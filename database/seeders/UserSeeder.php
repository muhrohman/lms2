<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Admin Akun Utama
        User::updateOrCreate(
            ['email' => 'admin@maganghub.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'provinsi' => null,
                'is_approved' => true,
            ]
        );

        // 2. Daftar 38 Provinsi di Indonesia
        $provinces = [
            // Sumatera
            ['name' => 'Provinsi Aceh', 'email' => 'aceh@maganghub.com', 'provinsi' => 'ACEH'],
            ['name' => 'Provinsi Sumatera Utara', 'email' => 'sumaterautara@maganghub.com', 'provinsi' => 'SUMATERA UTARA'],
            ['name' => 'Provinsi Sumatera Barat', 'email' => 'sumaterabarat@maganghub.com', 'provinsi' => 'SUMATERA BARAT'],
            ['name' => 'Provinsi Riau', 'email' => 'riau@maganghub.com', 'provinsi' => 'RIAU'],
            ['name' => 'Provinsi Jambi', 'email' => 'jambi@maganghub.com', 'provinsi' => 'JAMBI'],
            ['name' => 'Provinsi Sumatera Selatan', 'email' => 'sumateraselatan@maganghub.com', 'provinsi' => 'SUMATERA SELATAN'],
            ['name' => 'Provinsi Bengkulu', 'email' => 'bengkulu@maganghub.com', 'provinsi' => 'BENGKULU'],
            ['name' => 'Provinsi Lampung', 'email' => 'lampung@maganghub.com', 'provinsi' => 'LAMPUNG'],
            ['name' => 'Provinsi Kepulauan Bangka Belitung', 'email' => 'kepulauanbangkabelitung@maganghub.com', 'provinsi' => 'KEPULAUAN BANGKA BELITUNG'],
            ['name' => 'Provinsi Kepulauan Riau', 'email' => 'kepulauanriau@maganghub.com', 'provinsi' => 'KEPULAUAN RIAU'],

            // Jawa
            ['name' => 'Provinsi DKI Jakarta', 'email' => 'dkijakarta@maganghub.com', 'provinsi' => 'DKI JAKARTA'],
            ['name' => 'Provinsi Jawa Barat', 'email' => 'jabar@maganghub.com', 'provinsi' => 'JAWA BARAT'],
            ['name' => 'Provinsi Jawa Tengah', 'email' => 'jateng@maganghub.com', 'provinsi' => 'JAWA TENGAH'],
            ['name' => 'Provinsi DI Yogyakarta', 'email' => 'diyogyakarta@maganghub.com', 'provinsi' => 'DI YOGYAKARTA'],
            ['name' => 'Provinsi Jawa Timur', 'email' => 'jatim@maganghub.com', 'provinsi' => 'JAWA TIMUR'],
            ['name' => 'Provinsi Banten', 'email' => 'banten@maganghub.com', 'provinsi' => 'BANTEN'],

            // Bali & Nusa Tenggara
            ['name' => 'Provinsi Bali', 'email' => 'bali@maganghub.com', 'provinsi' => 'BALI'],
            ['name' => 'Provinsi Nusa Tenggara Barat', 'email' => 'ntb@maganghub.com', 'provinsi' => 'NUSA TENGGARA BARAT'],
            ['name' => 'Provinsi Nusa Tenggara Timur', 'email' => 'ntt@maganghub.com', 'provinsi' => 'NUSA TENGGARA TIMUR'],

            // Kalimantan
            ['name' => 'Provinsi Kalimantan Barat', 'email' => 'kalbar@maganghub.com', 'provinsi' => 'KALIMANTAN BARAT'],
            ['name' => 'Provinsi Kalimantan Tengah', 'email' => 'kalteng@maganghub.com', 'provinsi' => 'KALIMANTAN TENGAH'],
            ['name' => 'Provinsi Kalimantan Selatan', 'email' => 'kalsel@maganghub.com', 'provinsi' => 'KALIMANTAN SELATAN'],
            ['name' => 'Provinsi Kalimantan Timur', 'email' => 'kaltim@maganghub.com', 'provinsi' => 'KALIMANTAN TIMUR'],
            ['name' => 'Provinsi Kalimantan Utara', 'email' => 'kaltara@maganghub.com', 'provinsi' => 'KALIMANTAN UTARA'],

            // Sulawesi
            ['name' => 'Provinsi Sulawesi Utara', 'email' => 'sulut@maganghub.com', 'provinsi' => 'SULAWESI UTARA'],
            ['name' => 'Provinsi Sulawesi Tengah', 'email' => 'sulteng@maganghub.com', 'provinsi' => 'SULAWESI TENGAH'],
            ['name' => 'Provinsi Sulawesi Selatan', 'email' => 'sulsel@maganghub.com', 'provinsi' => 'SULAWESI SELATAN'],
            ['name' => 'Provinsi Sulawesi Tenggara', 'email' => 'sultra@maganghub.com', 'provinsi' => 'SULAWESI TENGGARA'],
            ['name' => 'Provinsi Gorontalo', 'email' => 'gorontalo@maganghub.com', 'provinsi' => 'GORONTALO'],
            ['name' => 'Provinsi Sulawesi Barat', 'email' => 'sulbar@maganghub.com', 'provinsi' => 'SULAWESI BARAT'],

            // Maluku
            ['name' => 'Provinsi Maluku', 'email' => 'maluku@maganghub.com', 'provinsi' => 'MALUKU'],
            ['name' => 'Provinsi Maluku Utara', 'email' => 'malukuutara@maganghub.com', 'provinsi' => 'MALUKU UTARA'],

            // Papua
            ['name' => 'Provinsi Papua', 'email' => 'papua@maganghub.com', 'provinsi' => 'PAPUA'],
            ['name' => 'Provinsi Papua Barat', 'email' => 'papuabarat@maganghub.com', 'provinsi' => 'PAPUA BARAT'],
            ['name' => 'Provinsi Papua Selatan', 'email' => 'papuaselatan@maganghub.com', 'provinsi' => 'PAPUA SELATAN'],
            ['name' => 'Provinsi Papua Tengah', 'email' => 'papuatengah@maganghub.com', 'provinsi' => 'PAPUA TENGAH'],
            ['name' => 'Provinsi Papua Pegunungan', 'email' => 'papuapegunungan@maganghub.com', 'provinsi' => 'PAPUA PEGUNUNGAN'],
            ['name' => 'Provinsi Papua Barat Daya', 'email' => 'papuabaratdaya@maganghub.com', 'provinsi' => 'PAPUA BARAT DAYA'],
        ];

        foreach ($provinces as $prov) {
            // Cocokkan berdasarkan email terlebih dahulu (kolom unik), atau provinsi
            $existing = User::where('email', $prov['email'])->first()
                ?: User::where('provinsi', $prov['provinsi'])->first();

            if ($existing) {
                $existing->update([
                    'name' => $prov['name'],
                    'email' => $prov['email'],
                    'provinsi' => $prov['provinsi'],
                    'role' => 'user',
                    'is_approved' => true,
                ]);
            } else {
                User::create([
                    'name' => $prov['name'],
                    'email' => $prov['email'],
                    'password' => Hash::make('password'),
                    'role' => 'user',
                    'provinsi' => $prov['provinsi'],
                    'is_approved' => true,
                ]);
            }
        }
    }
}
