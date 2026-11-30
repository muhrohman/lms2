<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Dashboard Statistik Maganghub')</title>

    <!-- Google Fonts: Inter -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <!-- DataTables CSS -->
    <link href="https://cdn.datatables.net/1.13.11/css/dataTables.bootstrap5.min.css" rel="stylesheet">
    <!-- Animate.css for smooth transitions -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css"/>

    <style>
        :root {
            --sidebar-width: 260px;
            --primary-color: #0ea5e9; /* Light professional blue/teal (Kemnaker vibe) */
            --primary-dark: #0284c7;
            --bg-light: #f8fafc;
            --sidebar-bg: #ffffff; /* Clean white sidebar */
            --sidebar-border: #e2e8f0;
            --sidebar-hover: #f1f5f9;
            --sidebar-text: #475569;
            --sidebar-active-bg: #e0f2fe;
            --sidebar-active-text: #0284c7;
            --text-main: #334155;
            --border-color: #e2e8f0;
        }

        body {
            background-color: var(--bg-light);
            font-family: 'Inter', sans-serif;
            color: var(--text-main);
            -webkit-font-smoothing: antialiased;
        }

        /* Sidebar Enterprise */
        .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: var(--sidebar-width);
            height: 100vh;
            background: var(--sidebar-bg);
            color: var(--sidebar-text);
            z-index: 1000;
            transition: transform 0.3s ease;
            overflow-y: auto;
            border-right: 1px solid var(--sidebar-border);
        }

        .sidebar-brand {
            padding: 1.5rem;
            border-bottom: 1px solid var(--sidebar-border);
            text-align: center;
        }

        .sidebar-brand img {
            height: 45px;
            object-fit: contain;
            margin-bottom: 0.5rem;
        }

        .sidebar-brand small {
            color: #64748b;
            font-size: 0.75rem;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        .sidebar-nav {
            padding: 1rem 0.75rem;
        }

        .sidebar-nav .nav-link {
            color: var(--sidebar-text);
            padding: 0.75rem 1rem;
            margin-bottom: 0.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            transition: all 0.2s ease;
            border-radius: 6px;
            font-size: 0.9rem;
            font-weight: 500;
        }

        .sidebar-nav .nav-link:hover {
            color: var(--primary-dark);
            background: var(--sidebar-hover);
        }

        .sidebar-nav .nav-link.active {
            color: var(--sidebar-active-text);
            background: var(--sidebar-active-bg);
            font-weight: 600;
        }

        .sidebar-nav .nav-link i {
            font-size: 1.1rem;
        }

        /* Main Content */
        .main-content {
            margin-left: var(--sidebar-width);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }

        /* Crisp Topbar */
        .topbar {
            background: #ffffff;
            padding: 1rem 1.75rem;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 999;
        }

        .topbar h5 {
            margin: 0;
            font-size: 1.1rem;
            font-weight: 600;
            color: #0f172a;
        }

        /* Content Area & Cards */
        .content-area {
            padding: 1.75rem;
            flex-grow: 1;
        }

        .stat-card, .chart-card, .table-card {
            background: #ffffff;
            border-radius: 8px;
            padding: 1.25rem;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
            border: 1px solid var(--border-color);
            transition: box-shadow 0.2s ease;
        }

        .stat-card:hover {
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .stat-card .stat-icon {
            width: 48px;
            height: 48px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            background: #f1f5f9;
            color: var(--primary-color);
        }

        .stat-card .stat-value {
            font-size: 1.75rem;
            font-weight: 700;
            color: #0f172a;
            line-height: 1.2;
            margin-bottom: 0.25rem;
        }

        .stat-card .stat-label {
            font-size: 0.8rem;
            color: #64748b;
            font-weight: 500;
        }

        .chart-card .chart-title {
            font-size: 1rem;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 1.25rem;
        }

        /* Buttons & Badges (Enterprise flat) */
        .btn {
            border-radius: 6px;
            font-weight: 500;
            padding: 0.4rem 1rem;
            font-size: 0.875rem;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }
        
        .btn-primary {
            background-color: var(--primary-color);
            border-color: var(--primary-color);
            color: #fff;
        }
        
        .btn-primary:hover {
            background-color: var(--primary-dark);
            border-color: var(--primary-dark);
        }

        .btn-outline-primary {
            color: var(--primary-color);
            border-color: var(--primary-color);
        }
        .btn-outline-primary:hover {
            background-color: var(--primary-color);
            color: #fff;
        }

        .badge {
            padding: 0.4em 0.7em;
            border-radius: 4px;
            font-weight: 500;
            font-size: 0.75rem;
        }

        /* Forms */
        .form-control, .input-group-text {
            border-radius: 6px;
            border-color: #cbd5e1;
            font-size: 0.9rem;
        }
        .form-control:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
        }

        /* Responsive */
        @media (max-width: 768px) {
            .sidebar {
                transform: translateX(-100%);
            }
            .sidebar.show {
                transform: translateX(0);
                box-shadow: 4px 0 15px rgba(0,0,0,0.1);
            }
            .main-content {
                margin-left: 0;
            }
            .content-area {
                padding: 1rem;
            }
        }
        
        /* Custom Scrollbar */
        ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        ::-webkit-scrollbar-track {
            background: transparent; 
        }
        ::-webkit-scrollbar-thumb {
            background: #cbd5e1; 
            border-radius: 3px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #94a3b8; 
        }
    </style>
    @stack('styles')
</head>
<body>
    <!-- Sidebar -->
    <nav class="sidebar" id="sidebar">
        <div class="sidebar-brand text-center pb-4">
            <div class="bg-white rounded-3 p-3 d-inline-block mb-3 shadow-sm" style="width: 100%;">
                <img src="{{ asset('images/kemnaker-logo.png') }}" alt="Kemnaker Logo" style="height: 45px; object-fit: contain; margin-bottom: 8px;">
                <small class="d-block fw-bold text-dark mt-1" style="font-size: 0.75rem;">Dashboard Statistik Penyelenggara</small>
            </div>
        </div>
        <div class="sidebar-nav">
            <a href="{{ route('dashboard') }}" class="nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}">
                <i class="bi bi-grid-1x2-fill"></i>
                Dashboard
            </a>
            @if(auth()->check() && auth()->user()->role === 'user')
            <a href="{{ route('export.excel') }}" class="nav-link text-success fw-semibold">
                <i class="bi bi-file-earmark-excel-fill text-success"></i>
                <span>Ekspor Excel</span>
            </a>
            @endif
            @if(auth()->check() && auth()->user()->role === 'admin')
            <a href="javascript:void(0)" class="nav-link text-success fw-semibold" data-bs-toggle="modal" data-bs-target="#exportModal">
                <i class="bi bi-file-earmark-excel-fill text-success"></i>
                <span>Ekspor Data Excel</span>
            </a>
            <a href="{{ route('import.form') }}" class="nav-link {{ request()->routeIs('import.*') ? 'active' : '' }}">
                <i class="bi bi-cloud-arrow-up-fill"></i>
                Import Data
            </a>
            <a href="{{ route('data.index') }}" class="nav-link {{ request()->routeIs('data.*') ? 'active' : '' }}">
                <i class="bi bi-database-fill-gear"></i>
                Manajemen Data
            </a>
            <a href="{{ route('users.index') }}" class="nav-link {{ request()->routeIs('users.*') ? 'active' : '' }}">
                <i class="bi bi-people-fill"></i>
                Manajemen User
            </a>
            @endif
        </div>
    </nav>

    <!-- Main Content -->
    <div class="main-content">
        <!-- Topbar -->
        <div class="topbar">
            <div class="d-flex align-items-center gap-3">
                <button class="btn btn-sm btn-outline-secondary d-md-none" onclick="document.getElementById('sidebar').classList.toggle('show')">
                    <i class="bi bi-list"></i>
                </button>
                <h5 class="mb-0 fw-bold" style="color: #0f172a; letter-spacing: 0.5px;">@yield('page-title', 'Dashboard')</h5>
            </div>
            <div class="d-flex align-items-center gap-3">
                <div class="d-none d-md-block text-end">
                    <div class="fw-bold text-dark" style="font-size: 0.85rem;">{{ auth()->user()->name ?? 'User' }}</div>
                    <div class="text-muted" style="font-size: 0.75rem;">{{ auth()->user()->provinsi ?? 'Administrator' }}</div>
                </div>
                <form action="{{ route('logout') }}" method="POST" class="m-0 p-0">
                    @csrf
                    <button type="submit" class="btn btn-sm btn-light border" title="Logout"><i class="bi bi-box-arrow-right text-danger"></i></button>
                </form>
            </div>
        </div>

        <!-- Content -->
        <div class="content-area">
            @if(session('success'))
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <i class="bi bi-check-circle-fill me-2"></i>{{ session('success') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            @endif

            @if(session('error'))
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ session('error') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            @endif

            @yield('content')
        </div>
    </div>

    <!-- MODAL EKSPOR DATA EXCEL (KHUSUS ADMIN) -->
    @if(auth()->check() && auth()->user()->role === 'admin')
    <div class="modal fade" id="exportModal" tabindex="-1" aria-labelledby="exportModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow border-0" style="border-radius: 12px; overflow: hidden;">
                <div class="modal-header text-white" style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);">
                    <h5 class="modal-title fw-bold fs-6" id="exportModalLabel">
                        <i class="bi bi-file-earmark-excel-fill me-2"></i>Ekspor Data Format Excel (.xlsx)
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <form action="{{ route('export.excel') }}" method="GET" id="exportExcelForm">
                    <div class="modal-body p-4">
                        <div class="alert alert-info border-0 d-flex align-items-center py-2 px-3 mb-3" style="background-color: #f0f9ff; color: #0369a1; border-radius: 8px; font-size: 0.825rem;">
                            <i class="bi bi-shield-check fs-5 me-2 flex-shrink-0"></i>
                            <div>
                                <strong>Privasi Terjamin:</strong> Sesuai instruksi, kolom <strong>ID Peserta</strong>, <strong>ID Mentor</strong>, dan <strong>ID Penyelenggara</strong> tidak diikutsertakan di dalam berkas Excel demi keamanan data.
                            </div>
                        </div>

                        <div class="mb-3">
                            <label for="modalExportProvinsi" class="form-label fw-semibold text-dark" style="font-size: 0.875rem;">Pilih Cakupan Wilayah Provinsi:</label>
                            <select name="provinsi" id="modalExportProvinsi" class="form-select form-select-sm py-2">
                                <option value="ALL">-- Seluruh Provinsi di Indonesia (Semua Data) --</option>
                                @php
                                    $daftarProvinsiModal = [
                                        'ACEH', 'BALI', 'BANTEN', 'BENGKULU', 'DAERAH ISTIMEWA YOGYAKARTA', 'DKI JAKARTA',
                                        'GORONTALO', 'JAMBI', 'JAWA BARAT', 'JAWA TENGAH', 'JAWA TIMUR', 'KALIMANTAN BARAT',
                                        'KALIMANTAN SELATAN', 'KALIMANTAN TENGAH', 'KALIMANTAN TIMUR', 'KALIMANTAN UTARA',
                                        'KEPULAUAN BANGKA BELITUNG', 'KEPULAUAN RIAU', 'LAMPUNG', 'MALUKU', 'MALUKU UTARA',
                                        'NUSA TENGGARA BARAT', 'NUSA TENGGARA TIMUR', 'PAPUA', 'PAPUA BARAT', 'PAPUA BARAT DAYA',
                                        'PAPUA PEGUNUNGAN', 'PAPUA SELATAN', 'PAPUA TENGAH', 'RIAU', 'SULAWESI BARAT',
                                        'SULAWESI SELATAN', 'SULAWESI TENGAH', 'SULAWESI TENGGARA', 'SULAWESI UTARA',
                                        'SUMATERA BARAT', 'SUMATERA SELATAN', 'SUMATERA UTARA'
                                    ];
                                @endphp
                                @foreach($daftarProvinsiModal as $provItem)
                                    <option value="{{ $provItem }}">Provinsi {{ ucwords(strtolower($provItem)) }}</option>
                                @endforeach
                            </select>
                            <small class="text-muted mt-1 d-block" style="font-size: 0.775rem;">
                                Pilih salah satu provinsi untuk mengunduh data khusus provinsi tersebut, atau pilih opsi seluruh provinsi.
                            </small>
                        </div>
                    </div>
                    <div class="modal-footer bg-light py-2 px-4 border-top-0 d-flex justify-content-between">
                        <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn btn-sm btn-success px-3 fw-bold shadow-sm">
                            <i class="bi bi-download me-1"></i> Unduh File Excel (.xlsx)
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    @endif

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.11/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.11/js/dataTables.bootstrap5.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
    @stack('scripts')
</body>
</html>
