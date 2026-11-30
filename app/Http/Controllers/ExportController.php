<?php

namespace App\Http\Controllers;

use App\Services\FastExcelExporter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExportController extends Controller
{
    /**
     * Export data peserta ke format Excel (.xlsx) khusus per provinsi atau semua.
     * ID Peserta dan ID Mentor tidak diikutkan demi privasi dan keamanan.
     */
    public function exportExcel(Request $request): BinaryFileResponse
    {
        set_time_limit(300);
        ini_set('memory_limit', '512M');

        $user = Auth::user();
        $provinsi = $request->query('provinsi');

        // Proteksi otorisasi: User daerah hanya diizinkan mengunduh provinsinya sendiri
        if ($user && $user->role === 'user') {
            $provinsi = $user->provinsi;
        }

        // Penamaan file yang rapi dan informatif
        if ($provinsi && strtoupper(trim($provinsi)) !== 'ALL') {
            $slug = Str::slug($provinsi, '_');
            $filename = 'Data_Peserta_Maganghub_'.strtoupper($slug).'_'.date('Ymd_His').'.xlsx';
        } else {
            $filename = 'Data_Peserta_Maganghub_SEMUA_PROVINSI_'.date('Ymd_His').'.xlsx';
        }

        $filters = $request->all();
        if ($provinsi) {
            $filters['provinsi'] = $provinsi;
        }

        $filePath = FastExcelExporter::exportToXlsx($provinsi, $filters);

        return response()->download($filePath, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }
}
