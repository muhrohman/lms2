<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Statistik Maganghub</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css"/>
    <style>
        body { 
            background-color: #f8fafc; 
            font-family: 'Inter', sans-serif;
            display: flex; align-items: center; justify-content: center; height: 100vh; 
        }
        .login-card { 
            width: 100%; max-width: 420px; border: 1px solid #e2e8f0; border-radius: 8px; 
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); 
            background: #ffffff;
        }
        .btn-primary { background-color: #0ea5e9; border-color: #0ea5e9; border-radius: 6px; }
        .btn-primary:hover { background-color: #0284c7; border-color: #0284c7; }
        .form-control, .input-group-text { border-radius: 6px; }
    </style>
</head>
<body class="animate__animated animate__fadeIn">
    <div class="card login-card p-4">
        <div class="text-center mb-4">
            <img src="{{ asset('images/kemnaker-logo.png') }}" alt="Logo" style="height: 50px;" class="mb-3">
            <h5 class="fw-bold text-dark">Login Maganghub</h5>
            <p class="text-muted small">Silakan masuk ke akun Anda</p>
        </div>
        
        @if (session('success'))
            <div class="alert alert-success small py-2">{{ session('success') }}</div>
        @endif

        @if ($errors->any())
            <div class="alert alert-danger small py-2">{{ $errors->first() }}</div>
        @endif

        <form action="{{ route('login.post') }}" method="POST">
            @csrf
            <div class="mb-3">
                <label class="form-label text-muted small fw-bold">Email</label>
                <div class="input-group">
                    <span class="input-group-text bg-white"><i class="bi bi-envelope"></i></span>
                    <input type="email" name="email" class="form-control" placeholder="nama@maganghub.com" required value="{{ old('email') }}">
                </div>
            </div>
            <div class="mb-4">
                <label class="form-label text-muted small fw-bold">Password</label>
                <div class="input-group">
                    <span class="input-group-text bg-white"><i class="bi bi-lock"></i></span>
                    <input type="password" name="password" class="form-control" placeholder="••••••••" required>
                </div>
            </div>
            <button type="submit" class="btn btn-primary w-100 fw-bold">Masuk</button>
            <!-- <div class="text-center mt-3 small">
                Belum punya akun? <a href="{{ route('register') }}" class="text-decoration-none">Daftar di sini</a>
            </div> -->
        </form>
    </div>
</body>
</html>
