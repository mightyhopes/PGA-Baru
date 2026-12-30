<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class SingleSessionEnforcer
{
    /**
     * Memastikan hanya SATU sesi aktif per user.
     * Jika user login dari perangkat baru, semua sesi lama otomatis dimusnahkan.
     * Ini mencegah akun yang dicuri untuk digunakan bersamaan.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && session()->getId()) {
            // Hapus semua sesi user ini KECUALI sesi saat ini
            DB::table('sessions')
                ->where('user_id', $user->id)
                ->where('id', '!=', session()->getId())
                ->delete();
        }

        return $next($request);
    }
}
