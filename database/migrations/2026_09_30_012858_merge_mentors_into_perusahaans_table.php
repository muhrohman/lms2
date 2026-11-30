<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add mentor columns to perusahaans
        Schema::table('perusahaans', function (Blueprint $table) {
            $table->string('provinsi')->nullable();
            $table->string('kota_kabupaten')->nullable();
            $table->integer('jumlah_mentor')->nullable();
        });

        // 2. Drop mentors table
        Schema::dropIfExists('mentors');
    }

    public function down(): void
    {
        Schema::table('perusahaans', function (Blueprint $table) {
            $table->dropColumn(['provinsi', 'kota_kabupaten', 'jumlah_mentor']);
        });

        Schema::create('mentors', function (Blueprint $table) {
            $table->id();
            $table->string('id_perusahaan')->nullable();
            $table->string('provinsi')->nullable();
            $table->string('kota_kabupaten')->nullable();
            $table->integer('jumlah_mentor')->nullable();
            $table->timestamps();
        });
    }
};
