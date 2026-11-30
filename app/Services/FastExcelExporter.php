<?php

namespace App\Services;

use App\Models\Peserta;
use Illuminate\Support\Facades\DB;
use XMLWriter;
use ZipArchive;

class FastExcelExporter
{
    /**
     * Export pesertas data to an XLSX file and return the temp file path.
     * Excludes id_peserta and id_mentor as per privacy requirement.
     *
     * @return string Path to the generated .xlsx file
     */
    public static function exportToXlsx(?string $provinsi = null, array $filters = []): string
    {
        $baseDir = storage_path('app'.DIRECTORY_SEPARATOR.'temp');
        if (! is_dir($baseDir)) {
            @mkdir($baseDir, 0755, true);
        }

        $sheetPath = $baseDir.DIRECTORY_SEPARATOR.'sheet_'.uniqid().'.xml';
        $zipPath = $baseDir.DIRECTORY_SEPARATOR.'export_'.uniqid().'.xlsx';

        // 1. Write xl/worksheets/sheet1.xml with streaming XMLWriter directly to $sheetPath
        $writer = new XMLWriter;
        $writer->openURI($sheetPath);
        $writer->startDocument('1.0', 'UTF-8', 'yes');
        $writer->startElement('worksheet');
        $writer->writeAttribute('xmlns', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');

        // Column widths definition (excluding id_peserta, id_mentor, & id_perusahaan)
        $widths = [
            1 => 8,    // No
            2 => 16,   // Jenis Kelamin
            3 => 26,   // Kab/Kota KTP
            4 => 26,   // Provinsi KTP
            5 => 30,   // Posisi / Jabatan
            6 => 32,   // Program Studi
            7 => 20,   // Jenjang Pendidikan
            8 => 35,   // Asal Universitas
            9 => 36,   // Nama Penyelenggara
            10 => 32,  // Nama K/L Perusahaan
            11 => 32,  // Nama K/L
            12 => 22,  // Jenis Penyelenggara
            13 => 26,  // Kab/Kota Penyelenggara
            14 => 26,  // Provinsi Penyelenggara
            15 => 18,  // Skala Usaha
            16 => 26,  // Sektor Usaha
            17 => 14,  // Ditetapkan
            18 => 12,  // Angkatan
            19 => 12,  // Batch
            20 => 15,  // Status
        ];

        $writer->startElement('cols');
        foreach ($widths as $colNum => $width) {
            $writer->startElement('col');
            $writer->writeAttribute('min', (string) $colNum);
            $writer->writeAttribute('max', (string) $colNum);
            $writer->writeAttribute('width', (string) $width);
            $writer->writeAttribute('customWidth', '1');
            $writer->endElement();
        }
        $writer->endElement(); // cols

        $writer->startElement('sheetData');

        // Header Row (Row 1, style 1)
        $headers = [
            'No',
            'Jenis Kelamin',
            'Kabupaten/Kota KTP Peserta',
            'Provinsi KTP Peserta',
            'Posisi / Jabatan',
            'Program Studi',
            'Jenjang Pendidikan',
            'Asal Universitas',
            'Nama Penyelenggara / Perusahaan',
            'Nama K/L Perusahaan',
            'Nama K/L',
            'Jenis Penyelenggara',
            'Kabupaten/Kota Penyelenggara',
            'Provinsi Penyelenggara',
            'Skala Usaha',
            'Sektor Usaha',
            'Ditetapkan',
            'Angkatan',
            'Batch',
            'Status',
        ];

        $writer->startElement('row');
        $writer->writeAttribute('r', '1');
        $writer->writeAttribute('ht', '28');
        $writer->writeAttribute('customHeight', '1');

        foreach ($headers as $colIdx => $head) {
            $colLetter = self::columnIndexToLetter($colIdx + 1);
            $writer->startElement('c');
            $writer->writeAttribute('r', $colLetter.'1');
            $writer->writeAttribute('t', 'inlineStr');
            $writer->writeAttribute('s', '1');
            $writer->startElement('is');
            $writer->writeElement('t', $head);
            $writer->endElement();
            $writer->endElement();
        }
        $writer->endElement(); // row 1

        // Base Query
        $query = Peserta::query()
            ->select([
                'jenis_kelamin',
                'kabupaten_kota_ktp',
                'provinsi_ktp',
                'posisi',
                'program_studi',
                'jenjang_pendidikan',
                'universitas',
                'nama_perusahaan',
                'nama_kl_perusahaan',
                'nama_kl',
                'jenis_penyelenggara',
                'kabupaten_kota',
                'provinsi',
                'skala',
                'sektor',
                'ditetapkan',
                'angkatan',
                'batch',
                'status',
            ]);

        // Filter Provinsi (supports alias DI Yogyakarta / Daerah Istimewa Yogyakarta)
        $targetProv = $provinsi ?: ($filters['provinsi'] ?? null);
        if ($targetProv && strtoupper(trim($targetProv)) !== 'ALL') {
            $provUpper = strtoupper(trim($targetProv));
            if (in_array($provUpper, ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA', 'D.I. YOGYAKARTA', 'YOGYAKARTA'])) {
                $query->whereIn('provinsi', ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA']);
            } else {
                $query->where('provinsi', $targetProv);
            }
        }

        // Additional filters if provided
        if (! empty($filters['kabupaten_kota'])) {
            $query->where('kabupaten_kota', $filters['kabupaten_kota']);
        }
        if (! empty($filters['sektor'])) {
            $query->where('sektor', $filters['sektor']);
        }
        if (! empty($filters['skala'])) {
            $skala = strtolower(trim($filters['skala']));
            if (str_contains($skala, 'large') || str_contains($skala, 'besar')) {
                $query->where(function ($q) {
                    $q->where('skala', 'like', '%large%')->orWhere('skala', 'like', '%besar%');
                });
            } elseif (str_contains($skala, 'medium') || str_contains($skala, 'menengah')) {
                $query->where(function ($q) {
                    $q->where('skala', 'like', '%medium%')->orWhere('skala', 'like', '%menengah%');
                });
            } elseif (str_contains($skala, 'small') || str_contains($skala, 'kecil')) {
                $query->where(function ($q) {
                    $q->where('skala', 'like', '%small%')->orWhere('skala', 'like', '%kecil%');
                });
            } else {
                $query->where('skala', $filters['skala']);
            }
        }
        if (! empty($filters['nama_kl'])) {
            $query->where('nama_kl', $filters['nama_kl']);
        }
        if (! empty($filters['posisi'])) {
            $query->where('posisi', $filters['posisi']);
        }
        if (! empty($filters['jenjang_pendidikan'])) {
            $query->where('jenjang_pendidikan', $filters['jenjang_pendidikan']);
        }
        if (! empty($filters['jenis_kelamin'])) {
            $query->where('jenis_kelamin', $filters['jenis_kelamin']);
        }
        if (! empty($filters['provinsi_ktp'])) {
            $query->where('provinsi_ktp', $filters['provinsi_ktp']);
        }
        if (! empty($filters['kabupaten_kota_ktp'])) {
            $query->where('kabupaten_kota_ktp', $filters['kabupaten_kota_ktp']);
        }
        if (! empty($filters['universitas'])) {
            $query->where('universitas', $filters['universitas']);
        }
        if (! empty($filters['program_studi'])) {
            $query->where('program_studi', $filters['program_studi']);
        }

        $rowNum = 1;
        $pdo = DB::connection()->getPdo();
        $sql = $query->orderBy('nama_perusahaan')->orderBy('posisi')->toSql();
        $bindings = $query->getBindings();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($bindings);

        while ($p = $stmt->fetch(\PDO::FETCH_ASSOC)) {
            $rowNum++;
            $writer->startElement('row');
            $writer->writeAttribute('r', (string) $rowNum);

            $values = [
                $rowNum - 1, // No
                $p['jenis_kelamin'] ?? '-',
                $p['kabupaten_kota_ktp'] ?? '-',
                $p['provinsi_ktp'] ?? '-',
                $p['posisi'] ?? '-',
                $p['program_studi'] ?? '-',
                $p['jenjang_pendidikan'] ?? '-',
                $p['universitas'] ?? '-',
                $p['nama_perusahaan'] ?? '-',
                $p['nama_kl_perusahaan'] ?? '-',
                $p['nama_kl'] ?? '-',
                $p['jenis_penyelenggara'] ?? '-',
                $p['kabupaten_kota'] ?? '-',
                $p['provinsi'] ?? '-',
                $p['skala'] ?? '-',
                $p['sektor'] ?? '-',
                $p['ditetapkan'] ?? '-',
                $p['angkatan'] ?? '-',
                $p['batch'] ?? '-',
                $p['status'] ?? '-',
            ];

            foreach ($values as $colIdx => $val) {
                $colLetter = self::columnIndexToLetter($colIdx + 1);
                $writer->startElement('c');
                $writer->writeAttribute('r', $colLetter.$rowNum);

                if (is_numeric($val) && $colIdx === 0) {
                    $writer->writeAttribute('s', '2'); // Centered style for No
                    $writer->writeElement('v', (string) $val);
                } else {
                    $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', (string) $val);
                    $writer->writeAttribute('t', 'inlineStr');
                    $writer->writeAttribute('s', '0');
                    $writer->startElement('is');
                    $writer->writeElement('t', $cleaned);
                    $writer->endElement();
                }

                $writer->endElement(); // c
            }

            $writer->endElement(); // row
        }

        $writer->endElement(); // sheetData
        $writer->endElement(); // worksheet
        $writer->endDocument();
        $writer->flush();
        unset($writer);

        // 2. Package into .xlsx using ZipArchive & addFromString
        $zip = new ZipArchive;
        $zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        // [Content_Types].xml
        $contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'."\n"
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            .'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            .'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            .'</Types>';
        $zip->addFromString('[Content_Types].xml', $contentTypes);

        // _rels/.rels
        $rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'."\n"
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            .'</Relationships>';
        $zip->addFromString('_rels/.rels', $rels);

        // xl/_rels/workbook.xml.rels
        $wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'."\n"
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            .'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            .'</Relationships>';
        $zip->addFromString('xl/_rels/workbook.xml.rels', $wbRels);

        // xl/workbook.xml
        $wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'."\n"
            .'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            .'<sheets>'
            .'<sheet name="Data Peserta" sheetId="1" r:id="rId1"/>'
            .'</sheets>'
            .'</workbook>';
        $zip->addFromString('xl/workbook.xml', $wb);

        // xl/styles.xml
        $styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'."\n"
            .'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<fonts count="2">'
            .'<font><sz val="10"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
            .'</fonts>'
            .'<fills count="3">'
            .'<fill><patternFill patternType="none"/></fill>'
            .'<fill><patternFill patternType="gray125"/></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FF0284C7"/></patternFill></fill>'
            .'</fills>'
            .'<borders count="2">'
            .'<border><left/><right/><top/><bottom/><diagonal/></border>'
            .'<border>'
            .'<left style="thin"><color rgb="FFD1D5DB"/></left>'
            .'<right style="thin"><color rgb="FFD1D5DB"/></right>'
            .'<top style="thin"><color rgb="FFD1D5DB"/></top>'
            .'<bottom style="thin"><color rgb="FFD1D5DB"/></bottom>'
            .'</border>'
            .'</borders>'
            .'<cellStyleXfs count="1">'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'
            .'</cellStyleXfs>'
            .'<cellXfs count="3">'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0"/>'
            .'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'</cellXfs>'
            .'</styleSheet>';
        $zip->addFromString('xl/styles.xml', $styles);

        // Add worksheet from streaming file
        $zip->addFile($sheetPath, 'xl/worksheets/sheet1.xml');
        $zip->close();

        // Delete temporary sheet XML file
        @unlink($sheetPath);

        return $zipPath;
    }

    private static function columnIndexToLetter(int $colIndex): string
    {
        $letter = '';
        while ($colIndex > 0) {
            $mod = ($colIndex - 1) % 26;
            $letter = chr(65 + $mod).$letter;
            $colIndex = (int) (($colIndex - $mod) / 26);
        }

        return $letter;
    }
}
