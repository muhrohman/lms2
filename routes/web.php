<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DataController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\ImportController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Auth Routes
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
Route::post('/register', [AuthController::class, 'register'])->name('register.post');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Protected Routes
Route::middleware(['auth'])->group(function () {
    Route::get('/', function () {
        return redirect()->route('dashboard');
    });
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/data', [DashboardController::class, 'data'])->name('dashboard.data');
    Route::get('/export/excel', [ExportController::class, 'exportExcel'])->name('export.excel');

    // Admin Only
    Route::middleware(['admin'])->group(function () {
        Route::get('/import', [ImportController::class, 'showForm'])->name('import.form');
        Route::post('/import', [ImportController::class, 'import'])->name('import.process');
        Route::get('/import/progress', [ImportController::class, 'progress'])->name('import.progress');

        // CRUD Data
        Route::get('/data', [DataController::class, 'index'])->name('data.index');
        Route::delete('/data/peserta/{id}', [DataController::class, 'destroy'])->name('data.destroy');

        // Manajemen User
        Route::resource('users', UserController::class)->except(['show']);
        Route::post('/users/{user}/approve', [UserController::class, 'approve'])->name('users.approve');
    });
});
