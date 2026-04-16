<?php

use App\Http\Controllers\ContainerController;
use Illuminate\Support\Facades\Route;

Route::get('/containers/search', [ContainerController::class, 'search']);

Route::get('/containers/{id}/logs', [ContainerController::class, 'logs']);

Route::get('/containers', [ContainerController::class, 'index']);
Route::post('/containers', [ContainerController::class, 'store']);
Route::patch('/containers/{id}', [ContainerController::class, 'archive']);
Route::delete('/containers/{id}', [ContainerController::class, 'destroy']);