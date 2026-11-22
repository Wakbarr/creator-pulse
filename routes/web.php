<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\VideoController;
use App\Http\Controllers\VideoStatController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('videos', VideoController::class);

    Route::post('videos/{video}/stats', [VideoStatController::class, 'store'])->name('videos.stats.store');
    Route::delete('videos/{video}/stats/{stat}', [VideoStatController::class, 'destroy'])->name('videos.stats.destroy');
});

require __DIR__.'/settings.php';
