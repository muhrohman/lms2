<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pesertas', function (Blueprint $table) {
            $table->index('nama_perusahaan');
            $table->index('posisi');
            $table->index('provinsi_ktp');
            $table->index('kabupaten_kota_ktp');
            $table->index('universitas');
            $table->index('program_studi');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pesertas', function (Blueprint $table) {
            $table->dropIndex(['nama_perusahaan']);
            $table->dropIndex(['posisi']);
            $table->dropIndex(['provinsi_ktp']);
            $table->dropIndex(['kabupaten_kota_ktp']);
            $table->dropIndex(['universitas']);
            $table->dropIndex(['program_studi']);
        });
    }
};
