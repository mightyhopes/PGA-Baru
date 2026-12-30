<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Super Admin',
                'email' => 'superadmin@example.com',
                'role' => 'super_admin',
            ],
            [
                'name' => 'Atasan',
                'email' => 'atasan@example.com',
                'role' => 'atasan',
            ],
            [
                'name' => 'Admin PO',
                'email' => 'adminpo@example.com',
                'role' => 'admin_po',
            ],
            [
                'name' => 'Admin Gudang',
                'email' => 'gudang@example.com',
                'role' => 'admin_gudang',
            ],
            [
                'name' => 'Produksi',
                'email' => 'produksi@example.com',
                'role' => 'produksi',
            ],
            [
                'name' => 'Finance',
                'email' => 'finance@example.com',
                'role' => 'finance',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'role' => $user['role'],
                    'is_active' => true,
                    'password' => Hash::make('password'),
                ]
            );
        }
    }
}