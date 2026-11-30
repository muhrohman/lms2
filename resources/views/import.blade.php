@extends('layouts.app')

@section('title', 'Import Data - Maganghub')
@section('page-title', 'Import Data')

@section('content')
<div class="row justify-content-center">
    <div class="col-lg-8">
        <div class="chart-card">
            <div class="chart-title">
                <i class="bi bi-cloud-arrow-up-fill me-2"></i>Upload File Excel (.xlsx)
            </div>

            @if($errors->any())
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    <ul class="mb-0">
                        @foreach($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <form action="{{ route('import.process') }}" method="POST" enctype="multipart/form-data" id="importForm">
                @csrf

                {{-- Drag & Drop Zone --}}
                <div class="upload-zone" id="dropZone">
                    <div class="upload-icon">
                        <i class="bi bi-file-earmark-excel"></i>
                    </div>
                    <h5 class="mb-2">Drag & drop file Excel di sini</h5>
                    <p class="text-muted mb-3">atau klik untuk memilih file</p>
                    <input type="file" name="file" id="fileInput" accept=".xlsx,.xls,.csv" class="d-none" required>
                    <button type="button" class="btn btn-outline-primary btn-sm" onclick="document.getElementById('fileInput').click()">
                        <i class="bi bi-folder2-open me-1"></i>Pilih File
                    </button>
                    <div class="mt-2">
                        <small class="text-muted">Format yang didukung: .xlsx, .xls, .csv</small>
                    </div>
                </div>

                {{-- File Info (hidden by default) --}}
                <div class="file-info d-none" id="fileInfo">
                    <div class="d-flex align-items-center gap-3 p-3 bg-light rounded-3">
                        <div class="file-icon">
                            <i class="bi bi-file-earmark-excel-fill text-success" style="font-size: 2.5rem;"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold" id="fileName">-</div>
                            <small class="text-muted" id="fileSize">-</small>
                        </div>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="clearFile()">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>
                </div>

                {{-- Submit Button --}}
                <div class="mt-4 d-grid">
                    <button type="submit" class="btn btn-primary btn-lg" id="submitBtn" disabled>
                        <i class="bi bi-cloud-arrow-up me-2"></i>Import Data
                    </button>
                </div>

                {{-- Progress Bar --}}
                <div id="progressContainer" class="mt-4 d-none">
                    <div class="d-flex justify-content-between mb-1">
                        <span class="small fw-semibold" id="progressText">Memproses data...</span>
                        <span class="small fw-bold text-primary" id="progressPercentage">0 Baris</span>
                    </div>
                    <div class="progress" style="height: 10px;">
                        <div id="progressBar" class="progress-bar progress-bar-striped progress-bar-animated bg-primary" role="progressbar" style="width: 100%"></div>
                    </div>
                </div>
            </form>

            {{-- Info --}}
            <div class="mt-4 p-3 bg-light rounded-3">
                <h6 class="fw-bold mb-2"><i class="bi bi-info-circle me-1"></i>Petunjuk Import</h6>
                <ul class="mb-0 small text-muted">
                    <li>File Excel harus memiliki header di baris pertama</li>
                    <li>Kolom yang didukung: ID Peserta, Jenis Kelamin, Provinsi, Posisi, Skala, Sektor, Program Studi, Jenjang Pendidikan, ID Perusahaan, Nama Perusahaan/Satker, dll.</li>
                    <li>Data yang sudah ada (berdasarkan ID Peserta) akan diperbarui jika ada kolom baru</li>
                    <li>Format yang didukung: .xlsx, .xls, .csv</li>
                </ul>
            </div>
        </div>
    </div>
</div>
@endsection

@push('styles')
<style>
    .upload-zone {
        border: 2px dashed #cbd5e1;
        border-radius: 12px;
        padding: 3rem 2rem;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        background: #f8fafc;
    }

    .upload-zone:hover,
    .upload-zone.dragover {
        border-color: var(--primary-color);
        background: #eef2ff;
    }

    .upload-zone .upload-icon {
        font-size: 3rem;
        color: #94a3b8;
        margin-bottom: 1rem;
    }

    .upload-zone:hover .upload-icon,
    .upload-zone.dragover .upload-icon {
        color: var(--primary-color);
    .btn-primary:disabled {
        background-color: #94a3b8;
        border-color: #94a3b8;
    }
</style>
@endpush

@push('scripts')
<script>
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const submitBtn = document.getElementById('submitBtn');

    // Click on drop zone to select file
    dropZone.addEventListener('click', () => fileInput.click());

    // Drag & Drop events
    ['dragenter', 'dragover'].forEach(event => {
        dropZone.addEventListener(event, (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(event => {
        dropZone.addEventListener(event, (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length) {
            fileInput.files = files;
            showFileInfo(files[0]);
        }
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            showFileInfo(e.target.files[0]);
        }
    });

    function showFileInfo(file) {
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);
        dropZone.classList.add('d-none');
        fileInfo.classList.remove('d-none');
        submitBtn.disabled = false;
    }

    function clearFile() {
        fileInput.value = '';
        dropZone.classList.remove('d-none');
        fileInfo.classList.add('d-none');
        submitBtn.disabled = true;
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Form submit loading state
    document.getElementById('importForm').addEventListener('submit', function(e) {
        // Generate unique ID
        const importId = 'import_' + Date.now();
        
        // Append importId to form action
        let action = this.getAttribute('action');
        this.setAttribute('action', action + (action.includes('?') ? '&' : '?') + 'import_id=' + importId);
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses File...';
        
        document.getElementById('progressContainer').classList.remove('d-none');
        
        // Start polling progress
        const progressInterval = setInterval(() => {
            fetch('{{ route("import.progress") }}?id=' + importId)
                .then(response => response.json())
                .then(data => {
                    if (data.rows > 0) {
                        document.getElementById('progressText').textContent = 'Mengimpor ke database...';
                        document.getElementById('progressPercentage').textContent = data.rows + ' Baris tersimpan';
                    }
                })
                .catch(err => console.log('Polling error', err));
        }, 1500);
        
        // Let form submit normally, page will refresh when done
    });
</script>
@endpush
