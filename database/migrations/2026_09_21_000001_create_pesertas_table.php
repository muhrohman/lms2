<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pesertas', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('id_peserta')->nullable()->unique();
            $table->string('jenis_kelamin')->nullable();
            $table->string('kabupaten_kota_ktp')->nullable();
            $table->string('provinsi_ktp')->nullable();
            $table->string('posisi')->nullable();
            $table->string('program_studi')->nullable();
            $table->string('jenjang_pendidikan', 10)->nullable();
            $table->string('universitas')->nullable();
            $table->string('id_perusahaan')->nullable();
            $table->string('nama_perusahaan')->nullable();
            $table->string('nama_kl_perusahaan')->nullable();
            $table->string('nama_kl')->nullable();
            $table->string('jenis_penyelenggara')->nullable();
            $table->string('kabupaten_kota')->nullable();
            $table->string('provinsi')->nullable();
            $table->integer('ditetapkan')->nullable();
            $table->integer('angkatan')->nullable();
            $table->integer('batch')->nullable();
            $table->string('status', 20)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pesertas');
    }
};
