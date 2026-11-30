@extends('layouts.app')

@section('title', 'Manajemen User')
@section('page-title', 'MANAJEMEN USER')

@section('content')
<div class="card table-card">
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="mb-0 fw-bold">Daftar Admin & User</h5>
        <div class="d-flex gap-2">
            <form action="{{ route('users.index') }}" method="GET" class="d-flex">
                <input type="text" name="search" class="form-control form-control-sm" placeholder="Cari nama, email..." value="{{ $search ?? '' }}">
                <button class="btn btn-secondary btn-sm ms-1" type="submit"><i class="bi bi-search"></i></button>
            </form>
            <a href="{{ route('users.create') }}" class="btn btn-primary btn-sm text-nowrap"><i class="bi bi-person-plus-fill me-1"></i>Tambah User</a>
        </div>
    </div>

    <div class="table-responsive">
        <table class="table table-borderless table-hover align-middle" style="font-size: 0.9rem;">
            <thead style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0; color: #475569;">
                <tr>
                    <th class="py-3">Nama Lengkap</th>
                    <th class="py-3">Email</th>
                    <th class="py-3">Role</th>
                    <th class="py-3">Provinsi (Bila User)</th>
                    <th class="py-3">Status</th>
                    <th width="200" class="text-center py-3">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @foreach($users as $user)
                <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td class="fw-bold" style="color: #1e293b;">{{ $user->name }}</td>
                    <td class="text-muted">{{ $user->email }}</td>
                    <td>
                        <span class="badge {{ $user->role === 'admin' ? 'bg-primary' : 'bg-info text-dark' }}">
                            {{ strtoupper($user->role) }}
                        </span>
                    </td>
                    <td>
                        @if($user->role === 'admin')
                            <span class="text-muted fst-italic">Semua Provinsi (Full Access)</span>
                        @else
                            <span class="fw-medium text-dark">{{ $user->provinsi ?? '-' }}</span>
                        @endif
                    </td>
                    <td>
                        @if($user->is_approved)
                            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">Approved</span>
                        @else
                            <span class="badge bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25">Pending</span>
                        @endif
                    </td>
                    <td class="text-center">
                        <div class="d-flex gap-1 justify-content-center">
                            @if(!$user->is_approved)
                                <form action="{{ route('users.approve', $user->id) }}" method="POST" class="d-inline">
                                    @csrf
                                    <button type="submit" class="btn btn-sm btn-outline-success" title="Setujui"><i class="bi bi-check-lg"></i></button>
                                </form>
                            @endif
                            <a href="{{ route('users.edit', $user->id) }}" class="btn btn-sm btn-outline-warning"><i class="bi bi-pencil"></i></a>
                            <form action="{{ route('users.destroy', $user->id) }}" method="POST" onsubmit="return confirm('Yakin ingin menghapus user ini?');" class="d-inline">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="btn btn-sm btn-outline-danger" title="Hapus"><i class="bi bi-trash3"></i></button>
                            </form>
                        </div>
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $users->links('pagination::bootstrap-5') }}
    </div>
</div>
@endsection
