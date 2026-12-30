<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Tambahkan security headers pada setiap response.
     * Melindungi dari: Clickjacking, MIME-sniffing, XSS, CSP, dan serangan lainnya.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Mencegah halaman di-embed dalam iframe (anti-Clickjacking)
        $response->headers->set('X-Frame-Options', 'DENY');

        // Mencegah browser menebak MIME type (anti MIME-sniffing)
        $response->headers->set('X-Content-Type-Options', 'nosniff');

        // Aktifkan filter XSS bawaan browser
        $response->headers->set('X-XSS-Protection', '1; mode=block');

        // Batasi informasi referrer yang dikirim ke situs lain
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Batasi sumber daya yang boleh dimuat browser (anti-Injection via external scripts)
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

        // Content Security Policy - Dilonggarkan penuh untuk Local Development Vite, diperketat untuk Production
        if (config('app.env') === 'production') {
            $csp = "default-src 'self'; " .
                   "script-src 'self'; " .
                   "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.bunny.net; " .
                   "font-src 'self' https://fonts.gstatic.com https://fonts.bunny.net; " .
                   "img-src 'self' data: blob:; " .
                   "connect-src 'self'; " .
                   "frame-ancestors 'none'; " .
                   "base-uri 'self'; " .
                   "form-action 'self';";
            $response->headers->set('Content-Security-Policy', $csp);
        } else {
            // Untuk local development, matikan CSP ketat agar Vite HMR (Hot Module Replacement) lancar
            // Vite menggunakan berbagai IP local (localhost, 127.0.0.1, [::1]) dan WebSockets
        }

        // Paksa browser selalu pakai HTTPS (aktif setelah SSL terpasang)
        if (config('app.env') === 'production') {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        }

        // Mencegah browser dari menyimpan cache sensitif
        if ($request->is('login', 'logout', 'profile*', 'users*')) {
            $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
            $response->headers->set('Pragma', 'no-cache');
        }

        return $response;
    }
}
