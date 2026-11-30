<?php

namespace App\Imports;

use App\Models\Peserta;
use Illuminate\Support\Facades\Cache;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithBatchInserts;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class PesertaImport implements ToModel, WithBatchInserts, WithChunkReading, WithHeadingRow
{
    protected $importId;

    protected $rows = 0;

    public function __construct($importId = null)
    {
        $this->importId = $importId;
    }

    public function model(array $row)
    {
        $this->rows++;
        if ($this->importId && $this->rows % 100 === 0) {
            Cache::put($this->importId, $this->rows, 600);
        }

        $id_peserta = $row['id_peserta'] ?? null;
        if (! $id_peserta) {
            return null;
        }

        $existing = Peserta::where('id_peserta', $id_peserta)->first();
        if ($existing) {
            $skala = $row['skala'] ?? $row['skala_usaha'] ?? null;
            $sektor = $row['sektor'] ?? $row['sektor_usaha'] ?? null;
            if (($skala && $existing->skala !== $skala) || ($sektor && $existing->sektor !== $sektor)) {
                $existing->update([
                    'skala' => $skala ?: $existing->skala,
                    'sektor' => $sektor ?: $existing->sektor,
                ]);
            }

            return null; // Skip data yang sudah ada di database
        }

        return new Peserta([
            'id_peserta' => $id_peserta,
            'jenis_kelamin' => $row['jenis_kelamin'] ?? null,
            'kabupaten_kota_ktp' => $row['kabupatenkota_ktp_peserta'] ?? $row['kabupaten_kota_ktp'] ?? null,
            'provinsi_ktp' => $row['provinsi_ktp_peserta'] ?? $row['provinsi_ktp'] ?? null,
            'posisi' => $row['posisi'] ?? null,
            'program_studi' => $row['nama_program_studi_peserta'] ?? $row['program_studi'] ?? null,
            'jenjang_pendidikan' => $row['jenjang_pendidikan_peserta'] ?? $row['jenjang_pendidikan'] ?? null,
            'universitas' => $row['universitas_peserta'] ?? $row['universitas'] ?? null,
            'id_perusahaan' => $row['id_perusahaan'] ?? null,
            'nama_perusahaan' => $row['nama_perusahaansatker'] ?? $row['nama_perusahaan'] ?? null,
            'nama_kl_perusahaan' => $row['nama_kl_perusahaan'] ?? $row['nama_kl_and_perusahaan'] ?? null,
            'nama_kl' => $row['nama_kl'] ?? null,
            'jenis_penyelenggara' => $row['jenis_penyelenggara'] ?? null,
            'kabupaten_kota' => $row['kabupatenkota'] ?? $row['kabupaten_kota'] ?? null,
            'provinsi' => $row['provinsi'] ?? null,
            'skala' => $row['skala'] ?? $row['skala_usaha'] ?? null,
            'sektor' => $row['sektor'] ?? $row['sektor_usaha'] ?? null,
            'ditetapkan' => intval($row['ditetapkan'] ?? 0),
            'angkatan' => intval($row['angkatan'] ?? 0),
            'batch' => intval($row['batch'] ?? 0),
            'status' => $row['status'] ?? null,
            'id_mentor' => $row['id_mentor'] ?? null,
        ]);
    }

    public function batchSize(): int
    {
        return 500;
    }

    public function chunkSize(): int
    {
        return 500;
    }
}
