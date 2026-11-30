<?php

namespace App\Http\Controllers;

use App\Services\FastExcelImporter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class ImportController extends Controller
{
    public function showForm()
    {
        return view('import');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file',
        ]);

        try {
            ini_set('memory_limit', '1024M');
            ini_set('max_execution_time', '0');

            $importId = $request->query('import_id');
            $importer = new FastExcelImporter($importId);
            $total = $importer->import($request->file('file'));

            if ($importId) {
                Cache::forget($importId);
            }

            return redirect()->back()->with('success', 'Import berhasil diproses! Sebanyak '.number_format($total, 0, ',', '.').' data peserta telah tersimpan di database.');
        } catch (\Throwable $e) {
            Log::error('Import error: '.$e->getMessage()."\n".$e->getTraceAsString());

            return redirect()->back()->with('error', 'Terjadi kesalahan saat import: '.$e->getMessage());
        }
    }

    public function progress(Request $request)
    {
        session()->save();

        $id = $request->query('id');
        if (! $id) {
            return response()->json(['rows' => 0]);
        }
        $rows = Cache::get($id, 0);

        return response()->json(['rows' => $rows]);
    }
}
