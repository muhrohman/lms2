<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perusahaans', function (Blueprint $table) {
            $table->id();
            $table->string('id_perusahaan')->nullable();
            $table->string('skala_usaha')->nullable();
            $table->string('posisi')->nullable();
            $table->integer('jumlah_kuota_disetujui')->nullable();
            $table->integer('jumlah_pendaftar')->nullable();
            $table->integer('jumlah_peserta_diterima')->nullable();
            $table->string('sektor_usaha')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('perusahaans');
    }
};
