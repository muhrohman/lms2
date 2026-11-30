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
            $table->string('skala', 50)->nullable()->after('provinsi')->index();
            $table->string('sektor', 255)->nullable()->after('skala')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pesertas', function (Blueprint $table) {
            $table->dropIndex(['skala']);
            $table->dropIndex(['sektor']);
            $table->dropColumn(['skala', 'sektor']);
        });
    }
};
