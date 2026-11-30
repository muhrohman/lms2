@extends('layouts.app')

@section('title', 'Dashboard Statistik Pemagangan')
@section('page-title', 'INFORMASI PROGRAM MAGANGHUB')

@push('styles')
<style>
    .butterfly-row {
        cursor: pointer;
        padding: 4px 6px;
        border-radius: 6px;
        transition: all 0.15s ease-in-out;
    }
    .butterfly-row:hover {
        background-color: #f1f5f9;
        transform: translateX(2px);
    }
    .butterfly-row.active {
        background-color: #e0f2fe !important;
        border: 1px solid #38bdf8;
    }
    .filter-chip {
        display: inline-flex;
        align-items: center;
        padding: 0.35rem 0.75rem;
        font-size: 0.8rem;
        font-weight: 500;
        border-radius: 50rem;
        background-color: #0284c7;
        color: #ffffff;
        box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        transition: all 0.2s;
    }
    .filter-chip:hover {
        background-color: #0369a1;
    }
    .filter-chip .btn-close-chip {
        margin-left: 0.5rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background-color: rgba(255,255,255,0.3);
        font-size: 0.65rem;
        line-height: 1;
        transition: background 0.15s;
    }
    .filter-chip .btn-close-chip:hover {
        background-color: rgba(255,255,255,0.6);
        color: #0f172a;
    }
    .chart-card {
        transition: border-color 0.2s;
    }
    .custom-scrollbar::-webkit-scrollbar {
        width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
    .table-hover tbody tr.cursor-pointer:hover {
        background-color: #f0f9ff;
        cursor: pointer;
    }
</style>
@endpush

@section('content')
<!-- ==========================================
     TABLEAU-STYLE INTERACTIVE CROSS-FILTER BAR
     ========================================== -->
<div id="crossFilterContainer" class="card shadow-sm mb-4" style="border-radius: 12px; background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%); border: 1px solid #bae6fd; display: none;">
    <div class="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div class="d-flex align-items-center flex-wrap gap-2">
            <span class="fw-bold text-primary small d-flex align-items-center me-1">
                <i class="bi bi-funnel-fill me-1"></i> Filter Aktif:
            </span>
            <div id="filterChipsList" class="d-flex flex-wrap gap-2 align-items-center">
                <!-- Filter chips dynamically populated -->
            </div>
        </div>
        <div class="d-flex align-items-center gap-2">
            <span id="filterLoadingIndicator" class="spinner-border spinner-border-sm text-primary" style="display: none;" role="status"></span>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 shadow-sm fw-medium" onclick="resetAllCrossFilters()">
                <i class="bi bi-arrow-counterclockwise me-1"></i> Reset Filter
            </button>
        </div>
    </div>
</div>

<!-- ==========================================
     BAGIAN 1: PENYELENGGARA PEMAGANGAN 
     ========================================== -->
<div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
    <div>
        <h3 class="fw-bold text-dark mb-1" style="letter-spacing: 1.5px;">PENYELENGGARA PEMAGANGAN</h3>
        <p class="text-muted small mb-0"><i class="bi bi-info-circle me-1"></i> Klik pada bar/elemen grafik di bawah untuk memfilter data dashboard secara otomatis (Cross-Filter)</p>
    </div>
    <div>
        @if(auth()->check() && auth()->user()->role === 'user')
            <a href="{{ route('export.excel') }}" class="btn btn-success btn-sm shadow-sm px-3 fw-semibold">
                <i class="bi bi-file-earmark-excel-fill me-1"></i> Unduh Data Excel ({{ auth()->user()->provinsi }})
            </a>
        @else
            <button type="button" class="btn btn-success btn-sm shadow-sm px-3 fw-semibold" data-bs-toggle="modal" data-bs-target="#exportModal">
                <i class="bi bi-file-earmark-excel-fill me-1"></i> Ekspor Data Excel (.xlsx)
            </button>
        @endif
    </div>
</div>

<!-- Summary Cards (Top Row) -->
<div class="row g-4 mb-5">
    <!-- Total Peserta -->
    <div class="col-12 col-lg">
        <div class="stat-card h-100">
            <div class="d-flex align-items-center mb-3">
                <div class="stat-icon"><i class="bi bi-people-fill"></i></div>
            </div>
            <div class="stat-value" id="stat-totalPeserta">{{ number_format($totalPeserta, 0, ',', '.') }}</div>
            <div class="stat-label">Total Peserta</div>
        </div>
    </div>
    <!-- Total Mentor -->
    <div class="col-12 col-lg">
        <div class="stat-card h-100">
            <div class="d-flex align-items-center mb-3">
                <div class="stat-icon" style="color: #f59e0b; background: #fef3c7;"><i class="bi bi-person-badge-fill"></i></div>
            </div>
            <div class="stat-value" id="stat-totalMentor">{{ number_format($totalMentor, 0, ',', '.') }}</div>
            <div class="stat-label">Total Mentor</div>
        </div>
    </div>
    <!-- Total Penyelenggara -->
    <div class="col-12 col-lg">
        <div class="stat-card h-100">
            <div class="d-flex align-items-center mb-3">
                <div class="stat-icon" style="color: #8b5cf6; background: #ede9fe;"><i class="bi bi-building-fill"></i></div>
            </div>
            <div class="stat-value" id="stat-totalPenyelenggara">{{ number_format($totalPenyelenggara, 0, ',', '.') }}</div>
            <div class="stat-label">Penyelenggara</div>
        </div>
    </div>
</div>

<!-- Butterfly Charts Row (Provinsi & Kab/Kota) -->
<div class="row g-4 mb-5">
    <!-- Provinsi -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Penyelenggara Berdasarkan Provinsi</h6>
                <span class="badge bg-light text-muted border" style="font-size: 0.72rem;">{{ number_format(count($provinsiData), 0, ',', '.') }} Provinsi</span>
            </div>
            <div style="height: 300px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                @php 
                    $maxProvPenyelenggara = count($provinsiData) > 0 ? max(array_column($provinsiData, 'penyelenggara')) : 1;
                    $maxProvPeserta = count($provinsiData) > 0 ? max(array_column($provinsiData, 'peserta')) : 1;
                    if ($maxProvPenyelenggara == 0) $maxProvPenyelenggara = 1;
                    if ($maxProvPeserta == 0) $maxProvPeserta = 1;
                @endphp
                
                <div style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
                    <div class="text-end text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">PENYELENGGARA</div>
                    <div class="text-center text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">PROVINSI</div>
                    <div class="text-start text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">PESERTA</div>
                </div>

                <div id="provinsiButterflyList">
                    @foreach($provinsiData as $prov)
                    <div class="butterfly-row" data-type="provinsi" data-value="{{ $prov['name'] }}" onclick="toggleCrossFilter('provinsi', '{{ addslashes($prov['name']) }}')" style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 8px;">
                        <!-- Penyelenggara (Kiri) -->
                        <div class="d-flex align-items-center justify-content-end" style="width: 100%;">
                            <span class="text-muted me-2 flex-shrink-0" style="font-size: 0.75rem;">{{ number_format($prov['penyelenggara'], 0, ',', '.') }}</span>
                            @if($prov['penyelenggara'] > 0)
                                <div style="height: 10px; width: {{ max(1, ($prov['penyelenggara'] / $maxProvPenyelenggara) * 75) }}%; background-color: #0ea5e9; border-radius: 4px; min-width: 6px;"></div>
                            @else
                                <div style="height: 10px; width: 0%;"></div>
                            @endif
                        </div>
                        
                        <!-- Label (Tengah) -->
                        <div class="text-center fw-bold text-dark text-truncate px-1" style="font-size: 0.7rem;" title="{{ $prov['name'] }}">
                            {{ $prov['name'] }}
                        </div>
                        
                        <!-- Peserta (Kanan) -->
                        <div class="d-flex align-items-center" style="width: 100%;">
                            @if($prov['peserta'] > 0)
                                <div style="height: 10px; width: {{ max(1, ($prov['peserta'] / $maxProvPeserta) * 75) }}%; background-color: #7dd3fc; border-radius: 4px; min-width: 6px;"></div>
                            @else
                                <div style="height: 10px; width: 0%;"></div>
                            @endif
                            <span class="text-muted ms-2 flex-shrink-0" style="font-size: 0.75rem;">{{ number_format($prov['peserta'], 0, ',', '.') }}</span>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
    <!-- Kab/Kota -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Penyelenggara Berdasarkan Kab/Kota</h6>
                <span class="badge bg-light text-muted border" style="font-size: 0.72rem;">{{ number_format(count($kotaData), 0, ',', '.') }} Kab/Kota</span>
            </div>
            <div style="height: 300px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                @php 
                    $maxKotaPenyelenggara = count($kotaData) > 0 ? max(array_column($kotaData, 'penyelenggara')) : 1;
                    $maxKotaPeserta = count($kotaData) > 0 ? max(array_column($kotaData, 'peserta')) : 1;
                    if ($maxKotaPenyelenggara == 0) $maxKotaPenyelenggara = 1;
                    if ($maxKotaPeserta == 0) $maxKotaPeserta = 1;
                @endphp
                
                <div style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
                    <div class="text-end text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">PENYELENGGARA</div>
                    <div class="text-center text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">KAB / KOTA</div>
                    <div class="text-start text-muted small fw-bold" style="font-size: 0.7rem; letter-spacing: 0.5px;">PESERTA</div>
                </div>

                <div id="kotaButterflyList">
                    @foreach($kotaData as $kota)
                    <div class="butterfly-row" data-type="kabupaten_kota" data-value="{{ $kota['name'] }}" onclick="toggleCrossFilter('kabupaten_kota', '{{ addslashes($kota['name']) }}')" style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 8px;">
                        <!-- Penyelenggara (Kiri) -->
                        <div class="d-flex align-items-center justify-content-end" style="width: 100%;">
                            <span class="text-muted me-2 flex-shrink-0" style="font-size: 0.75rem;">{{ number_format($kota['penyelenggara'], 0, ',', '.') }}</span>
                            @if($kota['penyelenggara'] > 0)
                                <div style="height: 10px; width: {{ max(1, ($kota['penyelenggara'] / $maxKotaPenyelenggara) * 75) }}%; background-color: #0ea5e9; border-radius: 4px; min-width: 6px;"></div>
                            @else
                                <div style="height: 10px; width: 0%;"></div>
                            @endif
                        </div>
                        
                        <!-- Label (Tengah) -->
                        <div class="text-center fw-bold text-dark text-truncate px-1" style="font-size: 0.7rem;" title="{{ $kota['name'] }}">
                            {{ $kota['name'] }}
                        </div>
                        
                        <!-- Peserta (Kanan) -->
                        <div class="d-flex align-items-center" style="width: 100%;">
                            @if($kota['peserta'] > 0)
                                <div style="height: 10px; width: {{ max(1, ($kota['peserta'] / $maxKotaPeserta) * 75) }}%; background-color: #7dd3fc; border-radius: 4px; min-width: 6px;"></div>
                            @else
                                <div style="height: 10px; width: 0%;"></div>
                            @endif
                            <span class="text-muted ms-2 flex-shrink-0" style="font-size: 0.75rem;">{{ number_format($kota['peserta'], 0, ',', '.') }}</span>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Row 2: Sektor & Skala Usaha -->
<div class="row g-4 mb-4">
    <!-- Sektor Usaha -->
    <div class="col-12 col-lg-8">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Penyelenggara Berdasarkan Sektor</h6>
                <span id="sektorBadge" class="badge bg-light text-muted border" style="font-size: 0.75rem;">Semua ({{ number_format(count($topSektorData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="sektorCanvasContainer" style="position: relative; height: {{ max(350, count($topSektorData) * 36) }}px;">
                    <canvas id="sektorChart"></canvas>
                </div>
            </div>
        </div>
    </div>
    <!-- Skala Usaha -->
    <div class="col-12 col-lg-4">
        <div class="chart-card p-3 shadow-sm h-100 d-flex flex-column" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <h6 class="text-center fw-bold text-secondary mb-3">Penyelenggara Berdasarkan Skala Usaha</h6>
            <div style="position: relative; height: 230px;">
                <canvas id="skalaChart"></canvas>
            </div>
            <div class="mt-auto pt-3 border-top">
                <div id="skalaCardsContainer" class="row g-2 text-center" style="font-size: 0.8rem;">
                    @foreach($skalaData as $s)
                    <div class="col-6">
                        <div class="p-2 rounded bg-light border cursor-pointer" onclick="toggleCrossFilter('skala', '{{ $s->raw_name }}')" style="cursor: pointer;" title="Klik untuk memfilter skala {{ $s->name }}">
                            <div class="text-muted small text-truncate" title="{{ $s->name }}">{{ $s->name }}</div>
                            <div class="fw-bold text-dark mt-1">{{ number_format($s->total, 0, ',', '.') }}</div>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Row 3: Penyelenggara K/L & Jabatan (50% / 50%) -->
<div class="row g-4 mb-4">
    <!-- Penyelenggara (K/L) -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Penyelenggara (K/L)</h6>
                <span id="klBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($topKlData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="klCanvasContainer" style="position: relative; height: {{ max(350, count($topKlData) * 36) }}px;">
                    <canvas id="klChart"></canvas>
                </div>
            </div>
        </div>
    </div>
    <!-- Berdasarkan Jabatan -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Berdasarkan Jabatan</h6>
                <span id="jabatanBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($topJabatanData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="jabatanCanvasContainer" style="position: relative; height: {{ max(350, min(32000, count($topJabatanData) * 36)) }}px;">
                    <canvas id="jabatanChart"></canvas>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Row 4: Nama Perusahaan / Unit Kerja (Full Width Table) -->
<div class="row g-4 mb-4">
    <div class="col-12">
        <div class="chart-card p-3 shadow-sm" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                    <h6 class="fw-bold text-secondary mb-0">Nama Perusahaan / Unit Kerja</h6>
                    <small class="text-muted">Klik pada baris nama perusahaan untuk memfilter data dashboard</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <input type="text" id="perusahaanSearchInput" class="form-control form-control-sm" placeholder="Cari perusahaan..." style="max-width: 250px;" oninput="filterPerusahaanTable()">
                    <span id="perusahaanBadge" class="badge bg-light text-muted border py-2 px-3" style="font-size: 0.75rem;">Semua ({{ number_format(count($topPerusahaanData), 0, ',', '.') }})</span>
                </div>
            </div>
            <div class="table-responsive custom-scrollbar" style="max-height: 350px; overflow-y: auto;">
                <table class="table table-sm table-hover align-middle mb-0" style="font-size: 0.85rem;">
                    <thead class="table-light sticky-top" style="z-index: 2;">
                        <tr>
                            <th style="width: 60px;" class="text-center">No</th>
                            <th>Nama Perusahaan / Unit Kerja</th>
                            <th class="text-end" style="width: 180px;">Total Peserta</th>
                        </tr>
                    </thead>
                    <tbody id="perusahaanTableBody">
                        @foreach($topPerusahaanData as $idx => $p)
                        <tr class="cursor-pointer" onclick="toggleCrossFilter('nama_perusahaan', '{{ addslashes($p->name) }}')" style="cursor: pointer;" title="Klik untuk memfilter: {{ $p->name }}">
                            <td class="text-muted text-center py-2">{{ $idx + 1 }}</td>
                            <td class="fw-semibold text-dark py-2">{{ $p->name }}</td>
                            <td class="text-end fw-bold text-primary py-2">{{ number_format($p->total, 0, ',', '.') }}</td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<hr class="my-5 border-2 shadow-sm" style="border-color: #cbd5e1;">

<!-- ==========================================
     BAGIAN 2: PESERTA PEMAGANGAN 
     ========================================== -->
<div class="text-center mb-4">
    <h3 class="fw-bold text-dark" style="letter-spacing: 1.5px;">PESERTA PEMAGANGAN</h3>
    <p class="text-muted small mb-0"><i class="bi bi-info-circle me-1"></i> Klik pada bar/donat grafik di bawah untuk memfilter data peserta</p>
</div>

<!-- Row 2: Pendidikan & Gender -->
<div class="row g-4 mb-4">
    <!-- Jenjang Pendidikan -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <h6 class="text-center fw-bold text-secondary mb-3">Berdasarkan Jenjang Pendidikan</h6>
            <div style="position: relative; height: 260px;">
                <canvas id="jenjangChart"></canvas>
            </div>
        </div>
    </div>
    <!-- Jenis Kelamin -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100 d-flex flex-column" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <h6 class="text-center fw-bold text-secondary mb-3">Berdasarkan Jenis Kelamin</h6>
            <div style="position: relative; height: 180px;">
                <canvas id="genderChart"></canvas>
            </div>
            <div class="mt-auto pt-3 border-top">
                <div id="genderCardsContainer" class="row g-2 text-center" style="font-size: 0.8rem;">
                    @foreach($genderData as $g)
                    <div class="col-6">
                        <div class="p-2 rounded bg-light border cursor-pointer" onclick="toggleCrossFilter('gender', '{{ $g->name }}')" style="cursor: pointer;" title="Klik untuk memfilter gender {{ $g->name }}">
                            <div class="text-muted small text-truncate" title="{{ $g->name }}">{{ $g->name }}</div>
                            <div class="fw-bold text-dark mt-1">{{ number_format($g->total, 0, ',', '.') }}</div>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Row 3: Provinsi KTP & Kab/Kota KTP -->
<div class="row g-4 mb-4">
    <!-- Provinsi Asal -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Asal Peserta (Provinsi)</h6>
                <span id="provKtpBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($provinsiKtpData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="provKtpCanvasContainer" style="position: relative; height: {{ max(350, count($provinsiKtpData) * 36) }}px;">
                    <canvas id="provKtpChart"></canvas>
                </div>
            </div>
        </div>
    </div>
    <!-- Kab/Kota Asal -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Asal Peserta (Kab/Kota)</h6>
                <span id="kotaKtpBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($kotaKtpData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="kotaKtpCanvasContainer" style="position: relative; height: {{ max(350, min(32000, count($kotaKtpData) * 36)) }}px;">
                    <canvas id="kotaKtpChart"></canvas>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Row 4: Universitas, Program Studi -->
<div class="row g-4 mb-5">
    <!-- Universitas -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Berdasarkan Asal Universitas</h6>
                <span id="univBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($univData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="univCanvasContainer" style="position: relative; height: {{ max(350, min(32000, count($univData) * 34)) }}px;">
                    <canvas id="univChart"></canvas>
                </div>
            </div>
        </div>
    </div>
    <!-- Program Studi -->
    <div class="col-12 col-lg-6">
        <div class="chart-card p-3 shadow-sm h-100" style="border-radius: 12px; background: #ffffff; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-secondary mb-0">Berdasarkan Program Studi</h6>
                <span id="prodiBadge" class="badge bg-light text-muted border" style="font-size: 0.72rem;">Semua ({{ number_format(count($prodiData), 0, ',', '.') }})</span>
            </div>
            <div style="height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 5px;" class="custom-scrollbar">
                <div id="prodiCanvasContainer" style="position: relative; height: {{ max(350, min(32000, count($prodiData) * 34)) }}px;">
                    <canvas id="prodiChart"></canvas>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#64748b';
    Chart.defaults.scale.grid.color = 'rgba(226, 232, 240, 0.4)';

    // Colors
    const gradientPrimary = '#0ea5e9';
    const gradientSecondary = '#bae6fd';
    const highlightActive = '#0284c7';
    const dimmedColor = '#cbd5e1';
    const skalaPalette = ['#0284c7', '#0ea5e9', '#38bdf8', '#bae6fd'];

    // Active cross-filter state
    const activeFilters = {
        sektor: null,
        skala: null,
        jenjang: null,
        gender: null,
        provinsi: null,
        kabupaten_kota: null,
        nama_kl: null,
        nama_perusahaan: null,
        posisi: null,
        provinsi_ktp: null,
        kabupaten_kota_ktp: null,
        universitas: null,
        program_studi: null
    };

    const filterLabels = {
        sektor: 'Sektor',
        skala: 'Skala Usaha',
        jenjang: 'Jenjang',
        gender: 'Gender',
        provinsi: 'Provinsi Penyelenggara',
        kabupaten_kota: 'Kab/Kota Penyelenggara',
        nama_kl: 'K/L',
        nama_perusahaan: 'Perusahaan',
        posisi: 'Jabatan/Posisi',
        provinsi_ktp: 'Provinsi KTP',
        kabupaten_kota_ktp: 'Kab/Kota KTP',
        universitas: 'Universitas',
        program_studi: 'Program Studi'
    };

    // Global chart instances
    const charts = {};

    // Pointer cursor on hover
    const onHoverPointer = (e, elements) => {
        e.native.target.style.cursor = (elements && elements.length > 0) ? 'pointer' : 'default';
    };

    // Custom Chart.js Plugin to draw exact detail numbers on horizontal bar charts
    const barValuePlugin = {
        id: 'barValuePlugin',
        afterDatasetsDraw(chart, args, options) {
            if (chart.config.type !== 'bar') return;
            const { ctx, chartArea } = chart;
            if (!chartArea) return;
            const meta = chart.getDatasetMeta(0);
            if (!meta || meta.hidden) return;

            ctx.save();
            ctx.font = "600 11px 'Inter', sans-serif";
            ctx.textBaseline = 'middle';

            meta.data.forEach((bar, index) => {
                const val = chart.data.datasets[0].data[index];
                if (val === undefined || val === null) return;
                const text = Number(val).toLocaleString('id-ID');
                
                if (chart.options.indexAxis === 'y') {
                    const posX = bar.x + 8;
                    const posY = bar.y;

                    ctx.textAlign = 'left';
                    ctx.fillStyle = '#475569';
                    ctx.fillText(text, posX, posY);
                } else {
                    const posX = bar.x;
                    const posY = bar.y - 8;
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#475569';
                    ctx.fillText(text, posX, posY);
                }
            });
            ctx.restore();
        }
    };
    Chart.register(barValuePlugin);

    // Helper function to format chart labels neatly in Title Case with smart abbreviations
    function formatChartLabel(str, maxLength = 38) {
        if (!str) return '';
        let text = String(str).trim();

        // 1. Direct dictionary for well-known Indonesian K/L and large institutions
        const upper = text.toUpperCase();
        const klDict = {
            'KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET, DAN TEKNOLOGI': 'Kemendikbudristek',
            'KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET DAN TEKNOLOGI': 'Kemendikbudristek',
            'KEMENTERIAN PENDIDIKAN DAN KEBUDAYAAN': 'Kemendikbud',
            'KEMENTERIAN KETENAGAKERJAAN': 'Kemnaker',
            'KEMENTERIAN KEUANGAN': 'Kemenkeu',
            'KEMENTERIAN KESEHATAN': 'Kemenkes',
            'KEMENTERIAN AGAMA': 'Kemenag',
            'KEMENTERIAN PERHUBUNGAN': 'Kemenhub',
            'KEMENTERIAN PERINDUSTRIAN': 'Kemenperin',
            'KEMENTERIAN PERDAGANGAN': 'Kemendag',
            'KEMENTERIAN PEKERJAAN UMUM DAN PERUMAHAN RAKYAT': 'KemenPUPR',
            'KEMENTERIAN PARIWISATA DAN EKONOMI KREATIF': 'Kemenparekraf',
            'KEMENTERIAN KOMUNIKASI DAN INFORMATIKA': 'Kemenkominfo',
            'KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA': 'Kemenkumham',
            'KEMENTERIAN SOSIAL': 'Kemensos',
            'KEMENTERIAN PERTANIAN': 'Kementan',
            'KEMENTERIAN KELAUTAN DAN PERIKANAN': 'KKP',
            'KEMENTERIAN ENERGI DAN SUMBER DAYA MINERAL': 'Kemen ESDM',
            'KEMENTERIAN LINGKUNGAN HIDUP DAN KEHUTANAN': 'KLHK',
            'KEMENTERIAN KOPERASI DAN USAHA KECIL DAN MENENGAH': 'Kemenkop UKM',
            'KEMENTERIAN PEMBERDAYAAN PEREMPUAN DAN PERLINDUNGAN ANAK': 'KemenPPPA',
            'KEMENTERIAN KOORDINATOR BIDANG PEREKONOMIAN': 'Kemenko Perekonomian',
            'KEMENTERIAN KOORDINATOR BIDANG KEMARITIMAN DAN INVESTASI': 'Kemenko Marves',
            'KEMENTERIAN KOORDINATOR BIDANG PEMBANGUNAN MANUSIA DAN KEBUDAYAAN': 'Kemenko PMK',
            'KEMENTERIAN KOORDINATOR BIDANG POLITIK, HUKUM, DAN KEAMANAN': 'Kemenko Polhukam',
            'KEMENTERIAN SEKRETARIAT NEGARA': 'Kemensetneg',
            'BADAN PUSAT STATISTIK': 'BPS',
            'BADAN RISET DAN INOVASI NASIONAL': 'BRIN',
            'BADAN PENGAWAS OBAT DAN MAKANAN': 'BPOM',
            'BADAN METEOROLOGI, KLIMATOLOGI, DAN GEOFISIKA': 'BMKG',
            'BADAN KEPENDUDUKAN DAN KELUARGA BERENCANA NASIONAL': 'BKKBN',
            'BADAN NASIONAL PENANGGULANGAN BENCANA': 'BNPB',
            'BADAN NASIONAL PENCARIAN DAN PERTOLONGAN': 'BASARNAS',
            'LEMBAGA KEBIJAKAN PENGADAAN BARANG/JASA PEMERINTAH': 'LKPP',
            'LEMBAGA KETAHANAN NASIONAL': 'Lemhannas',
            'LEMBAGA ILMU PENGETAHUAN INDONESIA': 'LIPI',
            'LEMBAGA PENYIARAN PUBLIK TELEVISI REPUBLIK INDONESIA': 'LPP TVRI',
            'LEMBAGA PENYIARAN PUBLIK RADIO REPUBLIK INDONESIA': 'LPP RRI',
            'KEPOLISIAN NEGARA REPUBLIK INDONESIA': 'Polri',
            'TENTARA NASIONAL INDONESIA': 'TNI',
            'MAHKAMAH AGUNG': 'Mahkamah Agung',
            'SEKRETARIAT JENDERAL DPR RI': 'Setjen DPR RI',
            'SEKRETARIAT JENDERAL DPD RI': 'Setjen DPD RI',
            'DAERAH KHUSUS IBUKOTA JAKARTA': 'DKI Jakarta',
            'DAERAH ISTIMEWA YOGYAKARTA': 'DI Yogyakarta'
        };

        if (klDict[upper]) {
            return klDict[upper];
        }

        // 2. Standardize administrative prefixes for cities/regencies
        text = text.replace(/^KABUPATEN\s+/i, 'Kab. ');
        text = text.replace(/^KOTA\s+ADMINISTRASI\s+/i, 'Kota Adm. ');
        text = text.replace(/^KOTA\s+/i, 'Kota ');
        text = text.replace(/^KEPULAUAN\s+/i, 'Kep. ');
        text = text.replace(/\s+KEPULAUAN\s+/gi, ' Kep. ');

        // If long Ministry prefix is present in non-dict string
        if (text.length > 30) {
            text = text.replace(/^KEMENTERIAN\s+/i, 'Kemen. ');
        }

        // 3. Known uppercase acronyms
        const acronyms = new Set([
            'DKI', 'DI', 'KTP', 'K/L', 'BUMN', 'BUMD', 'SDM', 'IT', 'TI', 
            'HR', 'HRD', 'UI', 'UX', 'QA', 'QC', 'CEO', 'CFO', 'CTO', 
            'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3', 'SMK', 'SMA', 'SMP', 'SD', 
            'PT', 'CV', 'TBK', 'BPJS', 'OJK', 'BNI', 'BRI', 'BCA', 'PLN', 'BPS', 
            'RI', 'RISET', 'KOMINFO', 'PP', 'UPT', 'BLKI', 'BLKN', 'BBPLK', 'BPVP',
            'KKP', 'PUPR', 'ESDM', 'KLHK', 'PMK', 'BNPB', 'BMKG', 'BPOM', 'BRIN'
        ]);

        // Lowercase conjunctions/prepositions in Indonesian
        const lowerWords = new Set([
            'dan', 'atau', 'di', 'ke', 'dari', 'yang', 'untuk', 'pada', 
            'dengan', 'terhadap', 'atas', 'oleh', 'serta', 'sebagai'
        ]);

        const words = text.split(/\s+/);
        let titleCased = words.map((w, idx) => {
            const clean = w.replace(/[^a-zA-Z0-9\/\-]/g, '').toUpperCase();
            if (acronyms.has(clean)) {
                return w.toUpperCase();
            }
            const lower = w.toLowerCase();
            if (idx > 0 && lowerWords.has(lower)) {
                return lower;
            }
            return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        }).join(' ');

        // 4. Word-boundary truncation so words are never cut awkwardly mid-word
        if (maxLength && titleCased.length > maxLength) {
            let truncated = titleCased.substring(0, maxLength);
            const lastSpace = truncated.lastIndexOf(' ');
            if (lastSpace > maxLength * 0.55) {
                truncated = truncated.substring(0, lastSpace);
            }
            return truncated.trim() + '...';
        }
        return titleCased;
    }

    // Perusahaan Table Filtering & Rendering
    let currentPerusahaanData = @json($topPerusahaanData);
    function renderPerusahaanTable(perusahaanList) {
        const inputEl = document.getElementById('perusahaanSearchInput');
        const query = (inputEl ? inputEl.value : '').toLowerCase().trim();
        let filtered = perusahaanList || [];
        if (query) {
            filtered = filtered.filter(p => String(p.name || '').toLowerCase().includes(query));
        }

        let perusHtml = '';
        if (filtered.length === 0) {
            perusHtml = `<tr><td colspan="3" class="text-center text-muted py-4">Tidak ada data perusahaan yang cocok</td></tr>`;
        } else {
            filtered.forEach((p, idx) => {
                let displayName = String(p.name || '');
                const isActive = (activeFilters.nama_perusahaan === p.name) ? 'table-primary fw-bold text-primary' : '';
                perusHtml += `
                    <tr class="cursor-pointer ${isActive}" onclick="toggleCrossFilter('nama_perusahaan', '${escapeJs(p.name)}')" style="cursor: pointer;" title="Klik untuk memfilter: ${escapeHtml(displayName)}">
                        <td class="text-muted text-center py-2" style="width: 60px;">${idx + 1}</td>
                        <td class="py-2 text-dark fw-semibold">${escapeHtml(displayName)}</td>
                        <td class="text-end fw-bold text-primary py-2" style="width: 180px;">${Number(p.total).toLocaleString('id-ID')}</td>
                    </tr>
                `;
            });
        }
        const bodyEl = document.getElementById('perusahaanTableBody');
        if (bodyEl) {
            bodyEl.innerHTML = perusHtml;
        }
    }

    function filterPerusahaanTable() {
        renderPerusahaanTable(currentPerusahaanData);
    }

    // Helper formatter for horizontal bars
    const hBarOptions = (showLegend = false) => ({
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        onHover: onHoverPointer,
        layout: {
            padding: {
                right: 75,
                left: 5,
                top: 4,
                bottom: 4
            }
        },
        plugins: { 
            legend: { 
                display: showLegend, 
                position: 'bottom',
                labels: { usePointStyle: true, boxWidth: 8, padding: 20 }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                titleFont: { size: 12, family: "'Inter', sans-serif", weight: '600' },
                bodyFont: { size: 12, family: "'Inter', sans-serif" },
                padding: 12,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    title: function(context) {
                        if (!context || context.length === 0) return '';
                        const item = context[0];
                        const chart = item.chart;
                        if (chart && chart._rawData && chart._rawData[item.dataIndex]) {
                            const raw = chart._rawData[item.dataIndex];
                            return raw.name || raw.kota || item.label;
                        }
                        return item.label;
                    },
                    label: function(context) {
                        return ' Total: ' + Number(context.raw).toLocaleString('id-ID');
                    }
                }
            }
        },
        scales: {
            x: { 
                grid: { display: true, drawBorder: false, borderDash: [5, 5] }, 
                ticks: { font: { size: 11, family: "'Inter', sans-serif" }, color: '#64748b' },
                grace: '25%'
            },
            y: { 
                grid: { display: false }, 
                ticks: { 
                    font: { size: 11, weight: '500', family: "'Inter', sans-serif" },
                    color: '#334155',
                    padding: 10,
                    autoSkip: false
                } 
            }
        }
    });

    // ==========================================
    // INITIALIZE CHARTS
    // ==========================================

    // Sektor Chart
    let currentSektorData = @json($topSektorData);
    charts.sektor = new Chart(document.getElementById('sektorChart'), {
        type: 'bar',
        data: {
            labels: currentSektorData.map(d => formatChartLabel(d.name, 45)),
            datasets: [{ 
                data: currentSektorData.map(d => d.total), 
                backgroundColor: gradientSecondary, 
                hoverBackgroundColor: gradientPrimary,
                borderRadius: 6, 
                barPercentage: 0.65, 
                minBarLength: 6 
            }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentSektorData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('sektor', item.name);
                    }
                }
            }
        }
    });
    charts.sektor._rawData = currentSektorData;

    // Skala Usaha Doughnut Chart
    let currentSkalaData = @json($skalaData);
    charts.skala = new Chart(document.getElementById('skalaChart'), {
        type: 'doughnut',
        data: {
            labels: currentSkalaData.map(d => d.name),
            datasets: [{
                data: currentSkalaData.map(d => d.total),
                backgroundColor: skalaPalette,
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            onHover: onHoverPointer,
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentSkalaData[idx];
                    if (item) {
                        toggleCrossFilter('skala', item.raw_name || item.name);
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { 
                        usePointStyle: true, 
                        boxWidth: 8, 
                        padding: 10, 
                        font: { size: 11 },
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                const dataset = data.datasets[0];
                                return data.labels.map((label, i) => {
                                    const val = dataset.data[i] || 0;
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getStyle(i);
                                    return {
                                        text: label + ': ' + Number(val).toLocaleString('id-ID'),
                                        fillStyle: style.backgroundColor,
                                        strokeStyle: style.borderColor,
                                        lineWidth: style.borderWidth,
                                        hidden: isNaN(dataset.data[i]) || meta.data[i].hidden,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const totalSum = context.dataset.data.reduce((a, b) => a + b, 0);
                            const val = context.raw || 0;
                            const pct = totalSum > 0 ? ((val / totalSum) * 100).toFixed(1) : 0;
                            return ' ' + Number(val).toLocaleString('id-ID') + ' Penyelenggara (' + pct + '%)';
                        }
                    }
                }
            }
        }
    });

    // Penyelenggara K/L Chart
    let currentKlData = @json($topKlData);
    charts.kl = new Chart(document.getElementById('klChart'), {
        type: 'bar',
        data: {
            labels: currentKlData.map(d => formatChartLabel(d.name, 38)),
            datasets: [{ data: currentKlData.map(d => d.total), backgroundColor: gradientSecondary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentKlData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('nama_kl', item.name);
                    }
                }
            }
        }
    });
    charts.kl._rawData = currentKlData;

    // Jabatan Chart
    let currentJabatanData = @json($topJabatanData);
    charts.jabatan = new Chart(document.getElementById('jabatanChart'), {
        type: 'bar',
        data: {
            labels: currentJabatanData.map(d => formatChartLabel(d.name, 38)),
            datasets: [{ data: currentJabatanData.map(d => d.total), backgroundColor: gradientSecondary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentJabatanData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('posisi', item.name);
                    }
                }
            }
        }
    });
    charts.jabatan._rawData = currentJabatanData;

    // Jenjang Chart
    let currentJenjangData = @json($jenjangData);
    charts.jenjang = new Chart(document.getElementById('jenjangChart'), {
        type: 'bar',
        data: {
            labels: currentJenjangData.map(d => d.name),
            datasets: [{ 
                data: currentJenjangData.map(d => d.total), 
                backgroundColor: gradientSecondary, 
                borderRadius: 6, 
                barPercentage: 0.5, 
                minBarLength: 6 
            }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentJenjangData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('jenjang', item.name);
                    }
                }
            }
        }
    });

    // Gender Doughnut
    let currentGenderData = @json($genderData);
    charts.gender = new Chart(document.getElementById('genderChart'), {
        type: 'doughnut',
        data: {
            labels: currentGenderData.map(d => d.name),
            datasets: [{
                data: currentGenderData.map(d => d.total),
                backgroundColor: [gradientPrimary, gradientSecondary],
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 4
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            cutout: '70%',
            onHover: onHoverPointer,
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentGenderData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('gender', item.name);
                    }
                }
            },
            plugins: { 
                legend: { 
                    position: 'bottom', 
                    labels: { 
                        usePointStyle: true, 
                        boxWidth: 8,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                const dataset = data.datasets[0];
                                return data.labels.map((label, i) => {
                                    const val = dataset.data[i] || 0;
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getStyle(i);
                                    return {
                                        text: label + ': ' + Number(val).toLocaleString('id-ID'),
                                        fillStyle: style.backgroundColor,
                                        strokeStyle: style.borderColor,
                                        lineWidth: style.borderWidth,
                                        hidden: isNaN(dataset.data[i]) || meta.data[i].hidden,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    } 
                }, 
                tooltip: { 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    padding: 12, 
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const totalSum = context.dataset.data.reduce((a, b) => a + b, 0);
                            const val = context.raw || 0;
                            const pct = totalSum > 0 ? ((val / totalSum) * 100).toFixed(1) : 0;
                            return ' ' + Number(val).toLocaleString('id-ID') + ' Peserta (' + pct + '%)';
                        }
                    }
                } 
            } 
        }
    });

    // Provinsi KTP Chart
    let currentProvKtpData = @json($provinsiKtpData);
    charts.provKtp = new Chart(document.getElementById('provKtpChart'), {
        type: 'bar',
        data: {
            labels: currentProvKtpData.map(d => formatChartLabel(d.name, 38)),
            datasets: [{ data: currentProvKtpData.map(d => d.total), backgroundColor: gradientPrimary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentProvKtpData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('provinsi_ktp', item.name);
                    }
                }
            }
        }
    });
    charts.provKtp._rawData = currentProvKtpData;

    // Kota KTP Chart
    let currentKotaKtpData = @json($kotaKtpData);
    charts.kotaKtp = new Chart(document.getElementById('kotaKtpChart'), {
        type: 'bar',
        data: {
            labels: currentKotaKtpData.map(d => formatChartLabel(d.name, 38)),
            datasets: [{ data: currentKotaKtpData.map(d => d.total), backgroundColor: gradientPrimary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentKotaKtpData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('kabupaten_kota_ktp', item.name);
                    }
                }
            }
        }
    });
    charts.kotaKtp._rawData = currentKotaKtpData;

    // Universitas Chart
    let currentUnivData = @json($univData);
    charts.univ = new Chart(document.getElementById('univChart'), {
        type: 'bar',
        data: {
            labels: currentUnivData.map(d => formatChartLabel(d.name, 36)),
            datasets: [{ data: currentUnivData.map(d => d.total), backgroundColor: gradientSecondary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentUnivData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('universitas', item.name);
                    }
                }
            }
        }
    });
    charts.univ._rawData = currentUnivData;

    // Prodi Chart
    let currentProdiData = @json($prodiData);
    charts.prodi = new Chart(document.getElementById('prodiChart'), {
        type: 'bar',
        data: {
            labels: currentProdiData.map(d => formatChartLabel(d.name, 36)),
            datasets: [{ data: currentProdiData.map(d => d.total), backgroundColor: gradientSecondary, borderRadius: 6, barPercentage: 0.65, minBarLength: 6 }]
        },
        options: {
            ...hBarOptions(false),
            onClick: (e, elements) => {
                if (elements && elements.length > 0) {
                    const idx = elements[0].index;
                    const item = currentProdiData[idx];
                    if (item && item.name) {
                        toggleCrossFilter('program_studi', item.name);
                    }
                }
            }
        }
    });
    charts.prodi._rawData = currentProdiData;

    // ==========================================
    // CROSS-FILTER CONTROLLER
    // ==========================================

    function toggleCrossFilter(type, value) {
        if (!value) return;
        if (activeFilters[type] === value) {
            activeFilters[type] = null; // Toggle OFF
        } else {
            activeFilters[type] = value; // Set filter
        }
        applyCrossFilters();
    }

    function removeCrossFilter(type) {
        activeFilters[type] = null;
        applyCrossFilters();
    }

    function resetAllCrossFilters() {
        for (let key in activeFilters) {
            activeFilters[key] = null;
        }
        applyCrossFilters();
    }

    function applyCrossFilters() {
        // 1. Render active filter chips
        const container = document.getElementById('crossFilterContainer');
        const chipsList = document.getElementById('filterChipsList');
        const loadingIndicator = document.getElementById('filterLoadingIndicator');
        
        let hasActive = false;
        let chipsHtml = '';

        for (let key in activeFilters) {
            if (activeFilters[key]) {
                hasActive = true;
                const labelTitle = filterLabels[key] || key;
                chipsHtml += `
                    <span class="filter-chip">
                        <span><strong>${escapeHtml(labelTitle)}:</strong> ${escapeHtml(activeFilters[key])}</span>
                        <span class="btn-close-chip" onclick="removeCrossFilter('${key}')" title="Hapus filter">✕</span>
                    </span>
                `;
            }
        }

        if (hasActive) {
            chipsList.innerHTML = chipsHtml;
            container.style.display = 'block';
        } else {
            container.style.display = 'none';
        }

        loadingIndicator.style.display = 'inline-block';

        // 2. Fetch aggregated data via AJAX
        const params = new URLSearchParams();
        for (let key in activeFilters) {
            if (activeFilters[key]) {
                params.append(key, activeFilters[key]);
            }
        }

        fetch(`{{ route('dashboard.data') }}?${params.toString()}`, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(response => response.json())
        .then(data => {
            updateDashboardView(data);
        })
        .catch(err => {
            console.error('Error fetching cross-filter dashboard data:', err);
        })
        .finally(() => {
            loadingIndicator.style.display = 'none';
        });
    }

    function updateDashboardView(data) {
        // 1. Update KPI Summary Cards
        document.getElementById('stat-totalPeserta').innerText = Number(data.totalPeserta || 0).toLocaleString('id-ID');
        document.getElementById('stat-totalMentor').innerText = Number(data.totalMentor || 0).toLocaleString('id-ID');
        document.getElementById('stat-totalPenyelenggara').innerText = Number(data.totalPenyelenggara || 0).toLocaleString('id-ID');

        // 2. Update Butterfly Provinsi
        const maxProvP = data.provinsiData.length > 0 ? Math.max(...data.provinsiData.map(d => d.penyelenggara), 1) : 1;
        const maxProvM = data.provinsiData.length > 0 ? Math.max(...data.provinsiData.map(d => d.peserta), 1) : 1;
        let provHtml = '';
        data.provinsiData.forEach(prov => {
            const pPct = maxProvP > 0 ? Math.max(1, (prov.penyelenggara / maxProvP) * 75) : 0;
            const mPct = maxProvM > 0 ? Math.max(1, (prov.peserta / maxProvM) * 75) : 0;
            const isActive = (activeFilters.provinsi === prov.name) ? 'active' : '';
            provHtml += `
                <div class="butterfly-row ${isActive}" data-type="provinsi" data-value="${escapeHtml(prov.name)}" onclick="toggleCrossFilter('provinsi', '${escapeJs(prov.name)}')" style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 8px;">
                    <div class="d-flex align-items-center justify-content-end" style="width: 100%;">
                        <span class="text-muted me-2 flex-shrink-0" style="font-size: 0.75rem;">${Number(prov.penyelenggara).toLocaleString('id-ID')}</span>
                        ${prov.penyelenggara > 0 ? `<div style="height: 10px; width: ${pPct}%; background-color: #0ea5e9; border-radius: 4px; min-width: 6px;"></div>` : `<div style="height: 10px; width: 0%;"></div>`}
                    </div>
                    <div class="text-center fw-bold text-dark text-truncate px-1" style="font-size: 0.7rem;" title="${escapeHtml(prov.name)}">
                        ${escapeHtml(prov.name)}
                    </div>
                    <div class="d-flex align-items-center" style="width: 100%;">
                        ${prov.peserta > 0 ? `<div style="height: 10px; width: ${mPct}%; background-color: #7dd3fc; border-radius: 4px; min-width: 6px;"></div>` : `<div style="height: 10px; width: 0%;"></div>`}
                        <span class="text-muted ms-2 flex-shrink-0" style="font-size: 0.75rem;">${Number(prov.peserta).toLocaleString('id-ID')}</span>
                    </div>
                </div>
            `;
        });
        document.getElementById('provinsiButterflyList').innerHTML = provHtml;

        // 3. Update Butterfly Kab/Kota
        const maxKotaP = data.kotaData.length > 0 ? Math.max(...data.kotaData.map(d => d.penyelenggara), 1) : 1;
        const maxKotaM = data.kotaData.length > 0 ? Math.max(...data.kotaData.map(d => d.peserta), 1) : 1;
        let kotaHtml = '';
        data.kotaData.forEach(kota => {
            const pPct = maxKotaP > 0 ? Math.max(1, (kota.penyelenggara / maxKotaP) * 75) : 0;
            const mPct = maxKotaM > 0 ? Math.max(1, (kota.peserta / maxKotaM) * 75) : 0;
            const isActive = (activeFilters.kabupaten_kota === kota.name) ? 'active' : '';
            kotaHtml += `
                <div class="butterfly-row ${isActive}" data-type="kabupaten_kota" data-value="${escapeHtml(kota.name)}" onclick="toggleCrossFilter('kabupaten_kota', '${escapeJs(kota.name)}')" style="display: grid; grid-template-columns: 1fr 140px 1fr; gap: 8px; align-items: center; margin-bottom: 8px;">
                    <div class="d-flex align-items-center justify-content-end" style="width: 100%;">
                        <span class="text-muted me-2 flex-shrink-0" style="font-size: 0.75rem;">${Number(kota.penyelenggara).toLocaleString('id-ID')}</span>
                        ${kota.penyelenggara > 0 ? `<div style="height: 10px; width: ${pPct}%; background-color: #0ea5e9; border-radius: 4px; min-width: 6px;"></div>` : `<div style="height: 10px; width: 0%;"></div>`}
                    </div>
                    <div class="text-center fw-bold text-dark text-truncate px-1" style="font-size: 0.7rem;" title="${escapeHtml(kota.name)}">
                        ${escapeHtml(kota.name)}
                    </div>
                    <div class="d-flex align-items-center" style="width: 100%;">
                        ${kota.peserta > 0 ? `<div style="height: 10px; width: ${mPct}%; background-color: #7dd3fc; border-radius: 4px; min-width: 6px;"></div>` : `<div style="height: 10px; width: 0%;"></div>`}
                        <span class="text-muted ms-2 flex-shrink-0" style="font-size: 0.75rem;">${Number(kota.peserta).toLocaleString('id-ID')}</span>
                    </div>
                </div>
            `;
        });
        document.getElementById('kotaButterflyList').innerHTML = kotaHtml;

        // 4. Update Sektor Chart
        currentSektorData = data.topSektorData || [];
        document.getElementById('sektorBadge').innerText = 'Semua (' + Number(currentSektorData.length).toLocaleString('id-ID') + ')';
        document.getElementById('sektorCanvasContainer').style.height = Math.max(350, currentSektorData.length * 36) + 'px';
        
        const sektorColors = currentSektorData.map(d => {
            if (activeFilters.sektor) {
                return (d.name === activeFilters.sektor) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });

        charts.sektor.data.labels = currentSektorData.map(d => formatChartLabel(d.name, 45));
        charts.sektor.data.datasets[0].data = currentSektorData.map(d => d.total);
        charts.sektor.data.datasets[0].backgroundColor = sektorColors;
        charts.sektor._rawData = currentSektorData;
        charts.sektor.update();

        // 5. Update Skala Chart & Cards
        currentSkalaData = data.skalaData || [];
        charts.skala.data.labels = currentSkalaData.map(d => d.name);
        charts.skala.data.datasets[0].data = currentSkalaData.map(d => d.total);
        charts.skala.update();

        let skalaCardsHtml = '';
        currentSkalaData.forEach(s => {
            const isScaleActive = (activeFilters.skala && (activeFilters.skala === s.raw_name || activeFilters.skala === s.name)) ? 'border-primary bg-primary-subtle' : 'bg-light';
            skalaCardsHtml += `
                <div class="col-6">
                    <div class="p-2 rounded border cursor-pointer ${isScaleActive}" onclick="toggleCrossFilter('skala', '${escapeJs(s.raw_name)}')" style="cursor: pointer;" title="Klik untuk memfilter skala ${escapeHtml(s.name)}">
                        <div class="text-muted small text-truncate" title="${escapeHtml(s.name)}">${escapeHtml(s.name)}</div>
                        <div class="fw-bold text-dark mt-1">${Number(s.total).toLocaleString('id-ID')}</div>
                    </div>
                </div>
            `;
        });
        document.getElementById('skalaCardsContainer').innerHTML = skalaCardsHtml;

        // 6. Update Penyelenggara K/L Chart
        currentKlData = data.topKlData || [];
        document.getElementById('klBadge').innerText = 'Semua (' + Number(currentKlData.length).toLocaleString('id-ID') + ')';
        document.getElementById('klCanvasContainer').style.height = Math.max(350, currentKlData.length * 36) + 'px';
        const klColors = currentKlData.map(d => {
            if (activeFilters.nama_kl) {
                return (d.name === activeFilters.nama_kl) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });
        charts.kl.data.labels = currentKlData.map(d => formatChartLabel(d.name, 38));
        charts.kl.data.datasets[0].data = currentKlData.map(d => d.total);
        charts.kl.data.datasets[0].backgroundColor = klColors;
        charts.kl._rawData = currentKlData;
        charts.kl.update();

        // 7. Update Top Perusahaan Table
        currentPerusahaanData = data.topPerusahaanData || [];
        document.getElementById('perusahaanBadge').innerText = 'Semua (' + Number(currentPerusahaanData.length).toLocaleString('id-ID') + ')';
        renderPerusahaanTable(currentPerusahaanData);

        // 8. Update Jabatan Chart
        currentJabatanData = data.topJabatanData || [];
        document.getElementById('jabatanBadge').innerText = 'Semua (' + Number(currentJabatanData.length).toLocaleString('id-ID') + ')';
        document.getElementById('jabatanCanvasContainer').style.height = Math.max(350, Math.min(32000, currentJabatanData.length * 36)) + 'px';
        const jabatanColors = currentJabatanData.map(d => {
            if (activeFilters.posisi) {
                return (d.name === activeFilters.posisi) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });
        charts.jabatan.data.labels = currentJabatanData.map(d => formatChartLabel(d.name, 38));
        charts.jabatan.data.datasets[0].data = currentJabatanData.map(d => d.total);
        charts.jabatan.data.datasets[0].backgroundColor = jabatanColors;
        charts.jabatan._rawData = currentJabatanData;
        charts.jabatan.update();

        // 9. Update Jenjang Chart
        currentJenjangData = data.jenjangData || [];
        const jenjangColors = currentJenjangData.map(d => {
            if (activeFilters.jenjang) {
                return (d.name.toLowerCase() === activeFilters.jenjang.toLowerCase()) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });
        charts.jenjang.data.labels = currentJenjangData.map(d => d.name);
        charts.jenjang.data.datasets[0].data = currentJenjangData.map(d => d.total);
        charts.jenjang.data.datasets[0].backgroundColor = jenjangColors;
        charts.jenjang._rawData = currentJenjangData;
        charts.jenjang.update();

        // 10. Update Gender Chart & Cards
        currentGenderData = data.genderData || [];
        charts.gender.data.labels = currentGenderData.map(d => d.name);
        charts.gender.data.datasets[0].data = currentGenderData.map(d => d.total);
        charts.gender.update();

        let genderCardsHtml = '';
        currentGenderData.forEach(g => {
            const isGenderActive = (activeFilters.gender && activeFilters.gender.toLowerCase() === g.name.toLowerCase()) ? 'border-primary bg-primary-subtle' : 'bg-light';
            genderCardsHtml += `
                <div class="col-6">
                    <div class="p-2 rounded border cursor-pointer ${isGenderActive}" onclick="toggleCrossFilter('gender', '${escapeJs(g.name)}')" style="cursor: pointer;" title="Klik untuk memfilter gender ${escapeHtml(g.name)}">
                        <div class="text-muted small text-truncate" title="${escapeHtml(g.name)}">${escapeHtml(g.name)}</div>
                        <div class="fw-bold text-dark mt-1">${Number(g.total).toLocaleString('id-ID')}</div>
                    </div>
                </div>
            `;
        });
        const genderContainer = document.getElementById('genderCardsContainer');
        if (genderContainer) {
            genderContainer.innerHTML = genderCardsHtml;
        }

        // 11. Update Provinsi KTP & Kota KTP
        currentProvKtpData = data.provinsiKtpData || [];
        document.getElementById('provKtpBadge').innerText = 'Semua (' + Number(currentProvKtpData.length).toLocaleString('id-ID') + ')';
        document.getElementById('provKtpCanvasContainer').style.height = Math.max(350, currentProvKtpData.length * 36) + 'px';
        const provKtpColors = currentProvKtpData.map(d => {
            if (activeFilters.provinsi_ktp) {
                return (d.name === activeFilters.provinsi_ktp) ? highlightActive : dimmedColor;
            }
            return gradientPrimary;
        });
        charts.provKtp.data.labels = currentProvKtpData.map(d => formatChartLabel(d.name, 38));
        charts.provKtp.data.datasets[0].data = currentProvKtpData.map(d => d.total);
        charts.provKtp.data.datasets[0].backgroundColor = provKtpColors;
        charts.provKtp._rawData = currentProvKtpData;
        charts.provKtp.update();

        currentKotaKtpData = data.kotaKtpData || [];
        document.getElementById('kotaKtpBadge').innerText = 'Semua (' + Number(currentKotaKtpData.length).toLocaleString('id-ID') + ')';
        document.getElementById('kotaKtpCanvasContainer').style.height = Math.max(350, Math.min(32000, currentKotaKtpData.length * 36)) + 'px';
        const kotaKtpColors = currentKotaKtpData.map(d => {
            if (activeFilters.kabupaten_kota_ktp) {
                return (d.name === activeFilters.kabupaten_kota_ktp) ? highlightActive : dimmedColor;
            }
            return gradientPrimary;
        });
        charts.kotaKtp.data.labels = currentKotaKtpData.map(d => formatChartLabel(d.name, 38));
        charts.kotaKtp.data.datasets[0].data = currentKotaKtpData.map(d => d.total);
        charts.kotaKtp.data.datasets[0].backgroundColor = kotaKtpColors;
        charts.kotaKtp._rawData = currentKotaKtpData;
        charts.kotaKtp.update();

        // 12. Update Univ & Prodi
        currentUnivData = data.univData || [];
        document.getElementById('univBadge').innerText = 'Semua (' + Number(currentUnivData.length).toLocaleString('id-ID') + ')';
        document.getElementById('univCanvasContainer').style.height = Math.max(350, Math.min(32000, currentUnivData.length * 34)) + 'px';
        const univColors = currentUnivData.map(d => {
            if (activeFilters.universitas) {
                return (d.name === activeFilters.universitas) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });
        charts.univ.data.labels = currentUnivData.map(d => formatChartLabel(d.name, 36));
        charts.univ.data.datasets[0].data = currentUnivData.map(d => d.total);
        charts.univ.data.datasets[0].backgroundColor = univColors;
        charts.univ._rawData = currentUnivData;
        charts.univ.update();

        currentProdiData = data.prodiData || [];
        document.getElementById('prodiBadge').innerText = 'Semua (' + Number(currentProdiData.length).toLocaleString('id-ID') + ')';
        document.getElementById('prodiCanvasContainer').style.height = Math.max(350, Math.min(32000, currentProdiData.length * 34)) + 'px';
        const prodiColors = currentProdiData.map(d => {
            if (activeFilters.program_studi) {
                return (d.name === activeFilters.program_studi) ? highlightActive : dimmedColor;
            }
            return gradientSecondary;
        });
        charts.prodi.data.labels = currentProdiData.map(d => formatChartLabel(d.name, 36));
        charts.prodi.data.datasets[0].data = currentProdiData.map(d => d.total);
        charts.prodi.data.datasets[0].backgroundColor = prodiColors;
        charts.prodi._rawData = currentProdiData;
        charts.prodi.update();
    }

    // Helper sanitizers
    function escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function escapeJs(text) {
        if (!text) return '';
        return String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    }

    // Sync active province filter to export modal
    const exportModalEl = document.getElementById('exportModal');
    if (exportModalEl) {
        exportModalEl.addEventListener('show.bs.modal', function () {
            const select = document.getElementById('modalExportProvinsi');
            if (select && activeFilters && activeFilters.provinsi) {
                for (let i = 0; i < select.options.length; i++) {
                    if (select.options[i].value.toUpperCase() === activeFilters.provinsi.toUpperCase()) {
                        select.selectedIndex = i;
                        break;
                    }
                }
            }
        });
    }
</script>
@endpush
