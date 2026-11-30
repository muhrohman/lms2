<?php

namespace App\Services;

use Exception;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use PDO;
use SimpleXMLElement;
use XMLReader;
use ZipArchive;

class FastExcelImporter
{
    protected ?string $importId;

    public function __construct(?string $importId = null)
    {
        $this->importId = $importId;
    }

    /**
     * Import file directly into the pesertas table.
     *
     * @param  UploadedFile|string  $file
     */
    public function import($file): int
    {
        $filePath = is_string($file) ? $file : $file->getRealPath();
        $ext = is_string($file)
            ? strtolower(pathinfo($filePath, PATHINFO_EXTENSION))
            : strtolower($file->getClientOriginalExtension());

        if ($ext === 'csv') {
            return $this->importCsv($filePath);
        }

        return $this->importXlsx($filePath);
    }

    /**
     * High-speed, low-memory streaming importer for .xlsx files.
     */
    protected function importXlsx(string $filePath): int
    {
        $zip = new ZipArchive;
        if ($zip->open($filePath) !== true) {
            throw new Exception('Tidak dapat membaca file Excel (.xlsx). Pastikan file tidak terkunci atau rusak.');
        }

        // 1. Load Shared Strings with XMLReader (memory efficient)
        $strings = [];
        if ($zip->locateName('xl/sharedStrings.xml') !== false) {
            $xml = new XMLReader;
            $xml->open('zip://'.str_replace('\\', '/', $filePath).'#xl/sharedStrings.xml');
            while ($xml->read()) {
                if ($xml->nodeType === XMLReader::ELEMENT && $xml->name === 'si') {
                    $node = new SimpleXMLElement($xml->readOuterXml());
                    $text = '';
                    if (isset($node->t)) {
                        $text = (string) $node->t;
                    } elseif (isset($node->r)) {
                        foreach ($node->r as $r) {
                            $text .= (string) $r->t;
                        }
                    }
                    $strings[] = $text;
                }
            }
            $xml->close();
        }

        // 2. Locate the primary worksheet
        $sheetPath = 'xl/worksheets/sheet1.xml';
        if ($zip->locateName($sheetPath) === false) {
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $stat = $zip->statIndex($i);
                if (preg_match('#^xl/worksheets/sheet\d+\.xml$#', $stat['name'])) {
                    $sheetPath = $stat['name'];
                    break;
                }
            }
        }

        if ($zip->locateName($sheetPath) === false) {
            $zip->close();
            throw new Exception('Tidak dapat menemukan worksheet pada file Excel.');
        }

        $xml = new XMLReader;
        $xml->open('zip://'.str_replace('\\', '/', $filePath).'#'.$sheetPath);

        $pdo = DB::connection()->getPdo();
        $headerMap = [];
        $batch = [];
        $totalProcessed = 0;
        $rowCount = 0;

        while ($xml->read()) {
            if ($xml->nodeType === XMLReader::ELEMENT && $xml->name === 'row') {
                $rowCount++;
                $rowXml = new SimpleXMLElement($xml->readOuterXml());
                $rowData = [];

                foreach ($rowXml->c as $c) {
                    $ref = (string) $c['r'];
                    preg_match('/([A-Z]+)(\d+)/', $ref, $m);
                    $colIdx = $this->colLetterToNumber($m[1] ?? 'A');

                    $type = (string) $c['t'];
                    $val = (string) $c->v;

                    if ($type === 's') {
                        $val = $strings[intval($val)] ?? '';
                    } elseif ($type === 'inlineStr' && isset($c->is->t)) {
                        $val = (string) $c->is->t;
                    }

                    $rowData[$colIdx] = trim($val);
                }

                if ($rowCount === 1) {
                    foreach ($rowData as $idx => $name) {
                        $clean = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $name));
                        $headerMap[$clean] = $idx;
                    }

                    continue;
                }

                $data = $this->mapRow($rowData, $headerMap);
                if ($data && ! empty($data['id_peserta'])) {
                    $batch[] = $data;
                }

                if (count($batch) >= 1000) {
                    $this->insertBatch($pdo, $batch);
                    $totalProcessed += count($batch);
                    $batch = [];
                    if ($this->importId) {
                        Cache::put($this->importId, $totalProcessed, 600);
                    }
                }
            }
        }

        $xml->close();
        $zip->close();

        if (! empty($batch)) {
            $this->insertBatch($pdo, $batch);
            $totalProcessed += count($batch);
            if ($this->importId) {
                Cache::put($this->importId, $totalProcessed, 600);
            }
        }

        return $totalProcessed;
    }

    /**
     * High-speed, streaming importer for .csv files.
     */
    protected function importCsv(string $filePath): int
    {
        $handle = fopen($filePath, 'r');
        if (! $handle) {
            throw new Exception('Gagal membuka file CSV.');
        }

        $firstLine = fgets($handle);
        $delimiter = (strpos($firstLine, ';') !== false && substr_count($firstLine, ';') > substr_count($firstLine, ',')) ? ';' : ',';
        rewind($handle);

        $headerRow = fgetcsv($handle, 0, $delimiter);
        $headerMap = [];
        foreach ($headerRow as $idx => $name) {
            $clean = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $name));
            $headerMap[$clean] = $idx;
        }

        $pdo = DB::connection()->getPdo();
        $batch = [];
        $totalProcessed = 0;

        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            $data = $this->mapRow($row, $headerMap);
            if ($data && ! empty($data['id_peserta'])) {
                $batch[] = $data;
            }

            if (count($batch) >= 1000) {
                $this->insertBatch($pdo, $batch);
                $totalProcessed += count($batch);
                $batch = [];
                if ($this->importId) {
                    Cache::put($this->importId, $totalProcessed, 600);
                }
            }
        }

        fclose($handle);

        if (! empty($batch)) {
            $this->insertBatch($pdo, $batch);
            $totalProcessed += count($batch);
            if ($this->importId) {
                Cache::put($this->importId, $totalProcessed, 600);
            }
        }

        return $totalProcessed;
    }

    /**
     * Map a raw row array to the pesertas table columns.
     */
    protected function mapRow(array $row, array $headerMap): ?array
    {
        $get = function ($keys) use ($row, $headerMap) {
            if (! is_array($keys)) {
                $keys = [$keys];
            }
            foreach ($keys as $k) {
                if (isset($headerMap[$k])) {
                    $idx = $headerMap[$k];
                    if (isset($row[$idx]) && $row[$idx] !== '') {
                        return $row[$idx];
                    }
                }
            }

            return null;
        };

        $idPeserta = $get(['idpeserta', 'id']);
        if (! $idPeserta) {
            return null;
        }

        $now = date('Y-m-d H:i:s');

        return [
            'id_peserta' => $idPeserta,
            'jenis_kelamin' => $get(['jeniskelamin', 'gender']),
            'kabupaten_kota_ktp' => $get(['kabupatenkotaktppeserta', 'kabupatenkotaktp', 'kabupatenkotaasal']),
            'provinsi_ktp' => $get(['provinsiktppeserta', 'provinsiktp', 'provinsiasal']),
            'posisi' => $get(['posisi', 'jabatan']),
            'program_studi' => $get(['namaprogramstudipeserta', 'programstudi', 'prodi']),
            'jenjang_pendidikan' => $get(['jenjangpendidikanpeserta', 'jenjangpendidikan', 'jenjang']),
            'universitas' => $get(['universitaspeserta', 'universitas', 'perguruantinggi']),
            'id_perusahaan' => $get(['idperusahaan']),
            'nama_perusahaan' => $get(['namaperusahaansatker', 'namaperusahaan', 'perusahaan']),
            'nama_kl_perusahaan' => $get(['namaklperusahaan', 'namaklandperusahaan']),
            'nama_kl' => $get(['namakl', 'kementerianlembaga']),
            'jenis_penyelenggara' => $get(['jenispenyelenggara']),
            'kabupaten_kota' => $get(['kabupatenkota', 'kota']),
            'provinsi' => $get(['provinsi']),
            'skala' => $get(['skala', 'skalausaha']),
            'sektor' => $get(['sektor', 'sektorusaha']),
            'ditetapkan' => is_numeric($get(['ditetapkan'])) ? intval($get(['ditetapkan'])) : null,
            'angkatan' => is_numeric($get(['angkatan'])) ? intval($get(['angkatan'])) : null,
            'batch' => is_numeric($get(['batch'])) ? intval($get(['batch'])) : null,
            'status' => $get(['status']),
            'id_mentor' => $get(['idmentor', 'mentor']),
            'created_at' => $now,
            'updated_at' => $now,
        ];
    }

    /**
     * Insert a batch of rows with ON DUPLICATE KEY UPDATE.
     */
    protected function insertBatch(PDO $pdo, array $batch): void
    {
        if (empty($batch)) {
            return;
        }

        $columns = [
            'id_peserta', 'jenis_kelamin', 'kabupaten_kota_ktp', 'provinsi_ktp',
            'posisi', 'program_studi', 'jenjang_pendidikan', 'universitas',
            'id_perusahaan', 'nama_perusahaan', 'nama_kl_perusahaan', 'nama_kl',
            'jenis_penyelenggara', 'kabupaten_kota', 'provinsi', 'skala', 'sektor',
            'ditetapkan', 'angkatan', 'batch', 'status', 'id_mentor', 'created_at', 'updated_at',
        ];

        $colList = implode(', ', array_map(fn ($c) => "`$c`", $columns));

        $updateList = implode(', ', array_map(function ($c) {
            return "`$c` = VALUES(`$c`)";
        }, array_filter($columns, fn ($c) => $c !== 'id_peserta' && $c !== 'created_at')));

        $rowPlaceholder = '('.implode(', ', array_fill(0, count($columns), '?')).')';
        $placeholders = implode(', ', array_fill(0, count($batch), $rowPlaceholder));

        $sql = "INSERT INTO `pesertas` ($colList) VALUES $placeholders ON DUPLICATE KEY UPDATE $updateList";

        $values = [];
        foreach ($batch as $row) {
            foreach ($columns as $c) {
                $values[] = $row[$c];
            }
        }

        $stmt = $pdo->prepare($sql);
        $stmt->execute($values);
    }

    /**
     * Convert Excel column letters (A, B, ..., AA, AB) to 0-based integer index.
     */
    protected function colLetterToNumber(string $col): int
    {
        $num = 0;
        $len = strlen($col);
        for ($i = 0; $i < $len; $i++) {
            $num = $num * 26 + (ord($col[$i]) - ord('A') + 1);
        }

        return $num - 1;
    }
}
