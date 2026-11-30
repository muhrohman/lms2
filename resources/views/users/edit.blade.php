@extends('layouts.app')

@section('title', 'Edit User')
@section('page-title', 'EDIT USER')

@section('content')
<div class="row">
    <div class="col-md-6">
        <div class="card table-card">
            <h5 class="mb-4 fw-bold">Ubah Data User</h5>
            
            <form action="{{ route('users.update', $user->id) }}" method="POST">
                @csrf
                @method('PUT')
                <div class="mb-3">
                    <label class="form-label fw-bold">Nama Lengkap</label>
                    <input type="text" name="name" class="form-control" required value="{{ old('name', $user->name) }}">
                    @error('name')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold">Email</label>
                    <input type="email" name="email" class="form-control" required value="{{ old('email', $user->email) }}">
                    @error('email')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold">Password (Opsional)</label>
                    <input type="password" name="password" class="form-control" minlength="6">
                    <div class="form-text">Kosongkan jika tidak ingin mengubah password.</div>
                    @error('password')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </div>

                <div class="mb-3">
                    <label class="form-label fw-bold">Role Akses</label>
                    <select name="role" id="roleSelect" class="form-select" required onchange="toggleProvinsi()">
                        <option value="user" {{ old('role', $user->role) === 'user' ? 'selected' : '' }}>User (Dibatasi per Provinsi)</option>
                        <option value="admin" {{ old('role', $user->role) === 'admin' ? 'selected' : '' }}>Admin (Full Access)</option>
                    </select>
                    @error('role')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </div>

                <div class="mb-4" id="provinsiContainer">
                    <label class="form-label fw-bold">Provinsi Akses</label>
                    <select name="provinsi" class="form-select">
                        <option value="">-- Pilih Provinsi --</option>
                        @foreach($provinsis as $prov)
                            <option value="{{ $prov }}" {{ old('provinsi', $user->provinsi) === $prov ? 'selected' : '' }}>{{ $prov }}</option>
                        @endforeach
                    </select>
                    <div class="form-text">Pilih provinsi. Kosongkan jika role Admin.</div>
                    @error('provinsi')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </div>

                <hr>
                <div class="d-flex justify-content-between">
                    <a href="{{ route('users.index') }}" class="btn btn-secondary">Batal</a>
                    <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    function toggleProvinsi() {
        var role = document.getElementById('roleSelect').value;
        var container = document.getElementById('provinsiContainer');
        if (role === 'admin') {
            container.style.display = 'none';
        } else {
            container.style.display = 'block';
        }
    }
    // Run on load
    toggleProvinsi();
</script>
@endpush
