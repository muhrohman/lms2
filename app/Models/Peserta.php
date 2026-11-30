<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Peserta extends Model
{
    use HasFactory;

    protected $fillable = [
        'id_peserta',
        'jenis_kelamin',
        'kabupaten_kota_ktp',
        'provinsi_ktp',
        'posisi',
        'program_studi',
        'jenjang_pendidikan',
        'universitas',
        'id_perusahaan',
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
        'id_mentor',
    ];
}
