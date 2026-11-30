<?php

namespace Tests\Feature;

use App\Models\Peserta;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExportTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Unauthenticated user cannot export.
     */
    public function test_unauthenticated_user_is_redirected_to_login(): void
    {
        $response = $this->get('/export/excel');

        $response->assertRedirect('/login');
    }

    /**
     * Admin can export data for a specific province.
     */
    public function test_admin_can_export_excel_for_specific_province(): void
    {
        $admin = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'is_approved' => true,
        ]);

        Peserta::create([
            'id_peserta' => 'P-001',
            'provinsi' => 'BALI',
            'nama_perusahaan' => 'PT Test Bali',
            'posisi' => 'Developer',
            'id_mentor' => 'M-001',
        ]);

        $response = $this->actingAs($admin)->get('/export/excel?provinsi=BALI');

        $response->assertStatus(200);
        $response->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }

    /**
     * Province user can export data and is scoped to their province.
     */
    public function test_province_user_can_export_excel(): void
    {
        $provinceUser = User::create([
            'name' => 'User Jabar',
            'email' => 'jabar@test.com',
            'password' => bcrypt('password'),
            'role' => 'user',
            'provinsi' => 'JAWA BARAT',
            'is_approved' => true,
        ]);

        Peserta::create([
            'id_peserta' => 'P-002',
            'provinsi' => 'JAWA BARAT',
            'nama_perusahaan' => 'PT Test Jabar',
            'posisi' => 'Staff',
            'id_mentor' => 'M-002',
        ]);

        $response = $this->actingAs($provinceUser)->get('/export/excel');

        $response->assertStatus(200);
        $response->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }
}
