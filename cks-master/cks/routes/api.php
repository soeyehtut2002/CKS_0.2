<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\BookingController;

Route::prefix('bookings')->group(function () {
    // CRUD operations
    Route::get('/', [BookingController::class, 'index']);
    Route::post('/', [BookingController::class, 'store']);
    Route::get('/{id}', [BookingController::class, 'show']);
    Route::put('/{id}', [BookingController::class, 'update']);
    Route::delete('/{id}', [BookingController::class, 'destroy']);
    
    // Additional features
    Route::post('/bulk-update', [BookingController::class, 'bulkUpdate']);
    Route::get('/stats', [BookingController::class, 'getStats']);
    Route::get('/available-slots', [BookingController::class, 'getAvailableSlots']);
});