@extends('layouts.app')

@section('title', 'Manajemen Data')
@section('page-title', 'MANAJEMEN DATA (ADMIN)')

@section('content')
<div class="card table-card">
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="mb-0 fw-bold">Daftar Semua Data</h5>
        <div class="d-flex gap-2">
            <form action="{{ route('data.index') }}" method="GET" class="d-flex">
                <input type="text" name="search" class="form-control form-control-sm" placeholder="Cari data..." value="{{ $search ?? '' }}">
                <button class="btn btn-secondary btn-sm ms-1" type="submit"><i class="bi bi-search"></i></button>
            </form>
            <button type="button" class="btn btn-success btn-sm text-nowrap" data-bs-toggle="modal" data-bs-target="#exportModal">
                <i class="bi bi-file-earmark-excel-fill me-1"></i>Ekspor Excel
            </button>
            <a href="{{ route('import.form') }}" class="btn btn-primary btn-sm text-nowrap"><i class="bi bi-plus-lg me-1"></i>Import Baru</a>
        </div>
    </div>

    <!-- Nav tabs -->
    <ul class="nav nav-tabs mb-4" id="dataTabs" role="tablist">
        <li class="nav-item" role="presentation">
            <button class="nav-link active fw-bold" id="peserta-tab" data-bs-toggle="tab" data-bs-target="#peserta" type="button" role="tab">Data Peserta</button>
        </li>
        <li class="nav-item" role="presentation">
            <button class="nav-link fw-bold" id="perusahaan-tab" data-bs-toggle="tab" data-bs-target="#perusahaan" type="button" role="tab">Data Penyelenggara</button>
        </li>
    </ul>

    <!-- Tab panes -->
    <div class="tab-content" id="dataTabsContent">
        
        <!-- PESERTA TAB -->
        <div class="tab-pane fade show active" id="peserta" role="tabpanel">
            <div class="table-responsive">
                <table class="table table-hover align-middle" style="font-size: 0.85rem;">
                    <thead class="table-light">
                        <tr>
                            <th>ID Peserta</th>
                            <th>Nama K/L</th>
                            <th>Nama Perusahaan</th>
                            <th>Provinsi</th>
                            <th>Posisi</th>
                            <th>ID Mentor</th>
                            <th>Status</th>
                            <th width="100">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($pesertas as $p)
                        <tr>
                            <td class="fw-bold">{{ Str::limit($p->id_peserta, 15) }}</td>
                            <td>{{ $p->nama_kl }}</td>
                            <td>{{ $p->nama_perusahaan }}</td>
                            <td>{{ $p->provinsi }}</td>
                            <td>{{ $p->posisi }}</td>
                            <td><span class="text-muted">{{ $p->id_mentor ?? '-' }}</span></td>
                            <td>
                                <span class="badge {{ $p->status === 'AKTIF' ? 'bg-success bg-opacity-10 text-success border border-success border-opacity-25' : 'bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25' }}">
                                    {{ $p->status }}
                                </span>
                            </td>
                            <td>
                                <form action="{{ route('data.destroy', $p->id) }}" method="POST" onsubmit="return confirm('Yakin ingin menghapus peserta ini?');">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-sm btn-danger py-0"><i class="bi bi-trash"></i> Hapus</button>
                                </form>
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="8" class="text-center text-muted py-4">Belum ada data tersedia.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            <div class="mt-3">
                {{ $pesertas->links('pagination::bootstrap-5') }}
            </div>
        </div>

        <!-- PERUSAHAAN TAB -->
        <div class="tab-pane fade" id="perusahaan" role="tabpanel">
            <div class="table-responsive">
                <table class="table table-hover align-middle" style="font-size: 0.85rem;">
                    <thead class="table-light">
                        <tr>
                            <th>ID Perusahaan</th>
                            <th>Nama Perusahaan</th>
                            <th>Provinsi</th>
                            <th>Kabupaten / Kota</th>
                            <th>Skala Usaha</th>
                            <th>Sektor</th>
                            <th>Total Peserta</th>
                            <th>Total Mentor Unik</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($perusahaans as $perush)
                        <tr>
                            <td class="fw-bold">{{ Str::limit($perush->id_perusahaan, 15) }}</td>
                            <td>{{ $perush->nama_perusahaan ?? '-' }}</td>
                            <td>{{ $perush->provinsi ?? '-' }}</td>
                            <td>{{ $perush->kabupaten_kota ?? '-' }}</td>
                            <td>
                                @if($perush->skala)
                                    <span class="badge bg-secondary text-capitalize">{{ $perush->skala }}</span>
                                @else
                                    <span class="text-muted">-</span>
                                @endif
                            </td>
                            <td><span class="text-truncate d-inline-block" style="max-width: 200px;" title="{{ $perush->sektor }}">{{ $perush->sektor ?? '-' }}</span></td>
                            <td><span class="badge bg-primary rounded-pill">{{ $perush->total_peserta ?? '0' }}</span></td>
                            <td><span class="badge bg-info text-dark rounded-pill">{{ $perush->total_mentor ?? '0' }}</span></td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="8" class="text-center text-muted py-4">Belum ada data tersedia.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            <div class="mt-3">
                {{ $perusahaans->links('pagination::bootstrap-5') }}
            </div>
        </div>

    </div>
</div>
@endsection

@push('scripts')
<script>
    // Remember active tab on reload
    document.addEventListener("DOMContentLoaded", function() {
        var activeTab = localStorage.getItem('activeTab');
        if (activeTab) {
            // Validate if activeTab still exists before trying to show
            if(document.querySelector(activeTab)) {
                var tab = new bootstrap.Tab(document.querySelector(activeTab));
                tab.show();
            } else {
                var tab = new bootstrap.Tab(document.querySelector('#peserta-tab'));
                tab.show();
            }
        }
        
        var tabEls = document.querySelectorAll('button[data-bs-toggle="tab"]');
        tabEls.forEach(function(tabEl) {
            tabEl.addEventListener('shown.bs.tab', function (event) {
                localStorage.setItem('activeTab', '#' + event.target.id);
            });
        });
    });
</script>
@endpush
