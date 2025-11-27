<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php', // ★ここで api.php を読み込む
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // 必要ならここにミドルウェアの設定を書く
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // 必要ならここに例外ハンドリングの設定を書く
    })
    ->create(); // ★これがとても重要！