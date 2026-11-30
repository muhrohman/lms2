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
            $table->index('provinsi');
            $table->index('kabupaten_kota');
            $table->index('jenjang_pendidikan');
            $table->index('jenis_kelamin');
            $table->index('status');
            $table->index('id_perusahaan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pesertas', function (Blueprint $table) {
            $table->dropIndex(['provinsi']);
            $table->dropIndex(['kabupaten_kota']);
            $table->dropIndex(['jenjang_pendidikan']);
            $table->dropIndex(['jenis_kelamin']);
            $table->dropIndex(['status']);
            $table->dropIndex(['id_perusahaan']);
        });
    }
};
