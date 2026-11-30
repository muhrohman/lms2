<?php

namespace App\Http\Controllers;

use App\Models\Peserta;
use Illuminate\Http\Request;

class DataController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');

        // Use custom query string parameters so pagination doesn't conflict
        $pesertas = Peserta::when($search, function ($query, $search) {
            $query->where('nama_perusahaan', 'like', "%{$search}%")
                ->orWhere('nama_kl', 'like', "%{$search}%")
                ->orWhere('provinsi', 'like', "%{$search}%")
                ->orWhere('posisi', 'like', "%{$search}%")
                ->orWhere('skala', 'like', "%{$search}%")
                ->orWhere('sektor', 'like', "%{$search}%")
                ->orWhere('id_peserta', 'like', "%{$search}%");
        })->paginate(30, ['*'], 'page_peserta')->withQueryString();

        $perusahaans = Peserta::when($search, function ($query, $search) {
            $query->where('id_perusahaan', 'like', "%{$search}%")
                ->orWhere('nama_perusahaan', 'like', "%{$search}%")
                ->orWhere('provinsi', 'like', "%{$search}%")
                ->orWhere('kabupaten_kota', 'like', "%{$search}%")
                ->orWhere('skala', 'like', "%{$search}%")
                ->orWhere('sektor', 'like', "%{$search}%");
        })
            ->whereNotNull('id_perusahaan')
            ->where('id_perusahaan', '!=', '')
            ->selectRaw('id_perusahaan, max(nama_perusahaan) as nama_perusahaan, max(provinsi) as provinsi, max(kabupaten_kota) as kabupaten_kota, max(skala) as skala, max(sektor) as sektor, count(id) as total_peserta, count(distinct id_mentor) as total_mentor')
            ->groupBy('id_perusahaan')
            ->paginate(30, ['*'], 'page_perusahaan')->withQueryString();

        return view('data.index', compact('pesertas', 'perusahaans', 'search'));
    }

    public function destroy($id)
    {
        Peserta::findOrFail($id)->delete();

        return back()->with('success', 'Data peserta berhasil dihapus.');
    }

    // destroyPerusahaan is removed since the view is now dynamic from pesertas
}
