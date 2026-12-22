<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EievController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\NewsController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/login-user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::controller(AuthController::class)->group(function(){
    Route::post('/admin-login','adminLogin');
    Route::post('/logout','logout');
});

Route::controller(NewsController::class)->group(function(){
    Route::get('news','index');
    Route::middleware(['auth:sanctum','superadmin'])->group(function(){
        Route::get('all-news','allNews');
        Route::post('news','store');
        Route::post('news/{id}','update');
        Route::delete('news/{id}','destroy');
    });
});

Route::controller(EievController::class)->group(function(){
    Route::get('eiev','index');
    Route::middleware(['auth:sanctum','superadmin'])->group(function(){
        Route::get('all-eiev','allEiev');
        Route::post('eiev','store');
        Route::post('eiev/{id}','update');
        Route::delete('eiev/{id}','destroy');
    });
});

Route::controller(EventController::class)->group(function(){
    Route::get('event','index');
    Route::get('countries', 'country');
    Route::middleware(['auth:sanctum','superadmin'])->group(function(){
        Route::get('all-event','allEvent');
        Route::post('event','store');
        Route::post('event/{id}','update');
        Route::delete('event/{id}','destroy');
    });
});

