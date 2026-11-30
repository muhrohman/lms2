<?php

namespace App\Http\Controllers;

use App\Models\Peserta;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class DashboardController extends Controller
{
    private function applyScope($query, $table)
    {
        $user = Auth::user();
        if ($user && $user->role === 'user' && $user->provinsi) {
            $provUpper = strtoupper(trim($user->provinsi));
            if (in_array($provUpper, ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA', 'D.I. YOGYAKARTA', 'YOGYAKARTA'])) {
                $query->whereIn('provinsi', ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA']);
            } else {
                $query->where('provinsi', $user->provinsi);
            }
        }

        return $query;
    }

    private function getBaseQuery(Request $request, ?string $exclude = null)
    {
        $query = $this->applyScope(Peserta::query(), 'peserta');

        if ($exclude !== 'provinsi' && $request->filled('provinsi')) {
            $provUpper = strtoupper(trim($request->provinsi));
            if (in_array($provUpper, ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA', 'D.I. YOGYAKARTA', 'YOGYAKARTA'])) {
                $query->whereIn('provinsi', ['DI YOGYAKARTA', 'DAERAH ISTIMEWA YOGYAKARTA']);
            } else {
                $query->where('provinsi', $request->provinsi);
            }
        }

        if ($exclude !== 'kabupaten_kota' && $request->filled('kabupaten_kota')) {
            $query->where('kabupaten_kota', $request->kabupaten_kota);
        }

        if ($exclude !== 'sektor' && $request->filled('sektor')) {
            $query->where('sektor', $request->sektor);
        }

        if ($exclude !== 'skala' && $request->filled('skala')) {
            $skala = strtolower(trim($request->skala));
            if (str_contains($skala, 'large') || str_contains($skala, 'besar')) {
                $query->whereRaw('LOWER(skala) = ?', ['large']);
            } elseif (str_contains($skala, 'medium') || str_contains($skala, 'menengah')) {
                $query->whereRaw('LOWER(skala) = ?', ['medium']);
            } elseif (str_contains($skala, 'small') || str_contains($skala, 'kecil')) {
                $query->whereRaw('LOWER(skala) = ?', ['small']);
            } elseif (str_contains($skala, 'micro') || str_contains($skala, 'mikro')) {
                $query->whereRaw('LOWER(skala) = ?', ['micro']);
            } else {
                $query->where('skala', $request->skala);
            }
        }

        if ($exclude !== 'jenjang' && $request->filled('jenjang')) {
            $j = strtoupper(trim($request->jenjang));
            if ($j === 'SARJANA') {
                $query->where(function ($q) {
                    $q->whereIn('jenjang_pendidikan', ['Sarjana', 'S1', 'S-1', 'SARJANA'])
                        ->orWhere('jenjang_pendidikan', 'LIKE', 'Sarjana%');
                });
            } elseif ($j === 'DIPLOMA') {
                $query->where(function ($q) {
                    $q->whereIn('jenjang_pendidikan', ['Diploma', 'D1', 'D2', 'D3', 'D4', 'D-1', 'D-2', 'D-3', 'D-4', 'DIPLOMA'])
                        ->orWhere('jenjang_pendidikan', 'LIKE', 'Diploma%')
                        ->orWhere('jenjang_pendidikan', 'REGEXP', '^D[0-4]');
                });
            } elseif ($j === 'PROFESI') {
                $query->where(function ($q) {
                    $q->whereIn('jenjang_pendidikan', ['Profesi', 'PROFESI'])
                        ->orWhere('jenjang_pendidikan', 'LIKE', 'Profesi%');
                });
            } else {
                $query->where('jenjang_pendidikan', $request->jenjang);
            }
        }

        if ($exclude !== 'gender' && $request->filled('gender')) {
            $g = strtoupper(trim($request->gender));
            $query->where('jenis_kelamin', $g);
        }

        if ($exclude !== 'nama_kl' && $request->filled('nama_kl')) {
            $query->where('nama_kl', $request->nama_kl);
        }

        if ($exclude !== 'nama_perusahaan' && $request->filled('nama_perusahaan')) {
            $query->where('nama_perusahaan', $request->nama_perusahaan);
        }

        if ($exclude !== 'posisi' && $request->filled('posisi')) {
            $query->where('posisi', $request->posisi);
        }

        if ($exclude !== 'provinsi_ktp' && $request->filled('provinsi_ktp')) {
            $query->where('provinsi_ktp', $request->provinsi_ktp);
        }

        if ($exclude !== 'kabupaten_kota_ktp' && $request->filled('kabupaten_kota_ktp')) {
            $query->where('kabupaten_kota_ktp', $request->kabupaten_kota_ktp);
        }

        if ($exclude !== 'universitas' && $request->filled('universitas')) {
            $query->where('universitas', $request->universitas);
        }

        if ($exclude !== 'program_studi' && $request->filled('program_studi')) {
            $query->where('program_studi', $request->program_studi);
        }

        return $query;
    }

    private function calculateDashboardData(Request $request): array
    {
        // ----------------------------------------------------
        // BAGIAN 1: PENYELENGGARA PEMAGANGAN
        // ----------------------------------------------------
        $kpiQuery = $this->getBaseQuery($request);
        $totalPeserta = (clone $kpiQuery)->count();
        $totalAktif = (clone $kpiQuery)->where('status', 'AKTIF')->count();
        $totalTidakAktif = (clone $kpiQuery)->where('status', 'TIDAK AKTIF')->count();

        $totalMentor = (clone $kpiQuery)->whereNotNull('id_mentor')->where('id_mentor', '!=', '')->distinct('id_mentor')->count('id_mentor');
        $totalPenyelenggara = (clone $kpiQuery)->whereNotNull('id_perusahaan')->where('id_perusahaan', '!=', '')->distinct('id_perusahaan')->count('id_perusahaan');

        // Provinsi Data (Butterfly)
        $provQuery = $this->getBaseQuery($request, 'provinsi');
        $penyelenggaraProv = (clone $provQuery)->selectRaw('provinsi, count(distinct id_perusahaan) as total')
            ->whereNotNull('provinsi')->where('provinsi', '!=', '')->groupBy('provinsi')->get()
            ->keyBy(fn ($item) => strtoupper(trim($item->provinsi)));

        $pesertaProv = (clone $provQuery)->selectRaw('provinsi, count(*) as total')
            ->whereNotNull('provinsi')->where('provinsi', '!=', '')->groupBy('provinsi')->get()
            ->keyBy(fn ($item) => strtoupper(trim($item->provinsi)));

        $allProvinsi = $penyelenggaraProv->keys()->merge($pesertaProv->keys())->unique();
        $provinsiData = [];
        foreach ($allProvinsi as $prov) {
            $provinsiData[] = [
                'name' => strtoupper($prov),
                'penyelenggara' => $penyelenggaraProv[$prov]->total ?? 0,
                'peserta' => $pesertaProv[$prov]->total ?? 0,
            ];
        }
        usort($provinsiData, fn ($a, $b) => $b['penyelenggara'] <=> $a['penyelenggara']);

        // Kab/Kota Data (Butterfly)
        $kotaQuery = $this->getBaseQuery($request, 'kabupaten_kota');
        $penyelenggaraKota = (clone $kotaQuery)->selectRaw('kabupaten_kota as kota, count(distinct id_perusahaan) as total')
            ->whereNotNull('kabupaten_kota')->where('kabupaten_kota', '!=', '')->groupBy('kabupaten_kota')->get()
            ->keyBy(fn ($item) => strtoupper(trim($item->kota)));

        $pesertaKota = (clone $kotaQuery)->selectRaw('kabupaten_kota as kota, count(*) as total')
            ->whereNotNull('kabupaten_kota')->where('kabupaten_kota', '!=', '')->groupBy('kabupaten_kota')->get()
            ->keyBy(fn ($item) => strtoupper(trim($item->kota)));

        $allKota = $penyelenggaraKota->keys()->merge($pesertaKota->keys())->unique();
        $kotaData = [];
        foreach ($allKota as $kota) {
            $kotaData[] = [
                'name' => strtoupper($kota),
                'penyelenggara' => $penyelenggaraKota[$kota]->total ?? 0,
                'peserta' => $pesertaKota[$kota]->total ?? 0,
            ];
        }
        usort($kotaData, fn ($a, $b) => $b['penyelenggara'] <=> $a['penyelenggara']);

        // Penyelenggara K/L
        $klQuery = $this->getBaseQuery($request, 'nama_kl');
        $topKlData = (clone $klQuery)->selectRaw('nama_kl as name, count(distinct id_perusahaan) as total')
            ->whereNotNull('nama_kl')->where('nama_kl', '!=', '')
            ->groupBy('nama_kl')->orderByDesc('total')->get();

        // Penyelenggara Berdasarkan Sektor (Seluruh Sektor)
        $sektorQuery = $this->getBaseQuery($request, 'sektor');
        $topSektorData = (clone $sektorQuery)->selectRaw('sektor as name, count(distinct id_perusahaan) as total')
            ->whereNotNull('sektor')->where('sektor', '!=', '')
            ->groupBy('sektor')->orderByDesc('total')->get();

        // Penyelenggara Berdasarkan Skala Usaha
        $skalaQuery = $this->getBaseQuery($request, 'skala');
        $skalaRaw = (clone $skalaQuery)->selectRaw('skala as name, count(distinct id_perusahaan) as total')
            ->whereNotNull('skala')->where('skala', '!=', '')
            ->groupBy('skala')->orderByDesc('total')->get();

        $skalaOrder = ['large' => 1, 'medium' => 2, 'small' => 3, 'micro' => 4];
        $skalaData = $skalaRaw->map(function ($item) {
            $raw = strtolower(trim($item->name));
            $label = match ($raw) {
                'large' => 'Besar (Large)',
                'medium' => 'Menengah (Medium)',
                'small' => 'Kecil (Small)',
                'micro' => 'Mikro (Micro)',
                default => ucfirst($raw),
            };

            return (object) [
                'name' => $label,
                'raw_name' => $raw,
                'total' => $item->total,
            ];
        })->sortBy(function ($item) use ($skalaOrder) {
            return $skalaOrder[$item->raw_name] ?? 99;
        })->values();

        // Nama Perusahaan/Unit Kerja (Lengkap, tanpa limit buatan)
        $perusahaanQuery = $this->getBaseQuery($request, 'nama_perusahaan');
        $topPerusahaanData = (clone $perusahaanQuery)->selectRaw('nama_perusahaan as name, count(*) as total')
            ->whereNotNull('nama_perusahaan')->where('nama_perusahaan', '!=', '')
            ->groupBy('nama_perusahaan')->orderByDesc('total')->get();

        // Berdasarkan Jabatan (Lengkap)
        $posisiQuery = $this->getBaseQuery($request, 'posisi');
        $topJabatanData = (clone $posisiQuery)->selectRaw('posisi as name, count(distinct id_perusahaan) as total')
            ->whereNotNull('posisi')->where('posisi', '!=', '')
            ->groupBy('posisi')->orderByDesc('total')->limit(1000)->get();

        // ----------------------------------------------------
        // BAGIAN 2: PESERTA PEMAGANGAN
        // ----------------------------------------------------
        $jenjangQuery = $this->getBaseQuery($request, 'jenjang');
        $jenjangDataRaw = (clone $jenjangQuery)->selectRaw('jenjang_pendidikan as name, count(*) as total')
            ->whereNotNull('jenjang_pendidikan')->where('jenjang_pendidikan', '!=', '')
            ->groupBy('jenjang_pendidikan')->get();

        $jenjangGroups = [];
        foreach ($jenjangDataRaw as $row) {
            $raw = trim($row->name);
            $upper = strtoupper($raw);

            if (in_array($upper, ['SARJANA', 'S1', 'S-1', 'STRATA 1', 'STRATA-1']) || str_starts_with($upper, 'SARJANA')) {
                $name = 'Sarjana';
            } elseif (
                in_array($upper, ['DIPLOMA', 'D1', 'D2', 'D3', 'D4', 'D-1', 'D-2', 'D-3', 'D-4', 'D I', 'D II', 'D III', 'D IV'])
                || str_starts_with($upper, 'DIPLOMA')
                || preg_match('/^D\s*[-_]?\s*[1-4]$/i', $upper)
            ) {
                $name = 'Diploma';
            } elseif (strcasecmp($upper, 'PROFESI') === 0 || str_starts_with($upper, 'PROFESI')) {
                $name = 'Profesi';
            } else {
                $name = ucwords(strtolower($raw));
            }

            if (! isset($jenjangGroups[$name])) {
                $jenjangGroups[$name] = 0;
            }
            $jenjangGroups[$name] += $row->total;
        }

        $jenjangOrder = ['Sarjana' => 1, 'Diploma' => 2, 'Profesi' => 3];
        $jenjangData = [];
        foreach ($jenjangGroups as $name => $total) {
            $jenjangData[] = (object) ['name' => $name, 'total' => $total];
        }
        usort($jenjangData, function ($a, $b) use ($jenjangOrder) {
            $orderA = $jenjangOrder[$a->name] ?? 99;
            $orderB = $jenjangOrder[$b->name] ?? 99;
            if ($orderA === $orderB) {
                return $b->total <=> $a->total;
            }

            return $orderA <=> $orderB;
        });

        $genderQuery = $this->getBaseQuery($request, 'gender');
        $genderData = (clone $genderQuery)->selectRaw('jenis_kelamin as name, count(*) as total')
            ->whereNotNull('jenis_kelamin')->where('jenis_kelamin', '!=', '')
            ->groupBy('jenis_kelamin')->get();

        // Asal Peserta Berdasarkan Provinsi (Lengkap, seluruh provinsi)
        $provKtpQuery = $this->getBaseQuery($request, 'provinsi_ktp');
        $provinsiKtpData = (clone $provKtpQuery)->selectRaw('provinsi_ktp as name, count(*) as total')
            ->whereNotNull('provinsi_ktp')->where('provinsi_ktp', '!=', '')
            ->groupBy('provinsi_ktp')->orderByDesc('total')->get();

        // Asal Peserta Berdasarkan Kab/Kota (Lengkap)
        $kotaKtpQuery = $this->getBaseQuery($request, 'kabupaten_kota_ktp');
        $kotaKtpData = (clone $kotaKtpQuery)->selectRaw('kabupaten_kota_ktp as name, count(*) as total')
            ->whereNotNull('kabupaten_kota_ktp')->where('kabupaten_kota_ktp', '!=', '')
            ->groupBy('kabupaten_kota_ktp')->orderByDesc('total')->limit(1000)->get();

        // Berdasarkan Asal Universitas (Lengkap)
        $univQuery = $this->getBaseQuery($request, 'universitas');
        $univData = (clone $univQuery)->selectRaw('universitas as name, count(*) as total')
            ->whereNotNull('universitas')->where('universitas', '!=', '')
            ->groupBy('universitas')->orderByDesc('total')->limit(1000)->get();

        // Berdasarkan Program Studi (Lengkap)
        $prodiQuery = $this->getBaseQuery($request, 'program_studi');
        $prodiData = (clone $prodiQuery)->selectRaw('program_studi as name, count(*) as total')
            ->whereNotNull('program_studi')->where('program_studi', '!=', '')
            ->groupBy('program_studi')->orderByDesc('total')->limit(1000)->get();

        return compact(
            'totalPeserta', 'totalAktif', 'totalTidakAktif', 'totalMentor', 'totalPenyelenggara',
            'provinsiData', 'kotaData',
            'topSektorData', 'skalaData',
            'topKlData', 'topPerusahaanData', 'topJabatanData', 'jenjangData', 'genderData',
            'provinsiKtpData', 'kotaKtpData', 'univData', 'prodiData'
        );
    }

    public function index(Request $request): View
    {
        $data = $this->calculateDashboardData($request);

        return view('dashboard', $data);
    }

    public function data(Request $request): JsonResponse
    {
        $data = $this->calculateDashboardData($request);

        return response()->json($data);
    }
}
