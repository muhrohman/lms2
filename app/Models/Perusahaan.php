<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Perusahaan extends Model
{
    use HasFactory;

    protected $fillable = [
        'id_perusahaan',
        'skala_usaha',
        'posisi',
        'jumlah_kuota_disetujui',
        'jumlah_pendaftar',
        'jumlah_peserta_diterima',
        'sektor_usaha',
        'provinsi',
        'kota_kabupaten',
        'jumlah_mentor',
    ];
}
