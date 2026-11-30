<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // 管理者アカウント (admin) - 存在する場合は更新、なければ作成
        User::updateOrCreate(
            ['email' => 'admin@example.com'], // 検索キー
            [
                'name' => '管理者',
                'employee_number' => 'ADM001',
                'department' => '総務部',
                'password' => Hash::make('Passw0rd!'),
                'is_admin' => true,
                'license_type' => '中型自動車第一種運転免許（8t限定）',
                'license_number' => '123456789001',
                'license_expiry_date' => Carbon::now()->addYears(2),
                'insurance_company' => '東京海上日動',
                'insurance_policy_number' => 'POL-ADM-001',
                'insurance_type' => '任意保険',
                'insurance_personal_liability' => '無制限',
                'insurance_property_liability' => '無制限',
            ]
        );

        // 一般ユーザーアカウント (test) - 存在する場合は更新、なければ作成
        User::updateOrCreate(
            ['email' => 'test@example.com'], // 検索キー
            [
                'name' => 'テストユーザー',
                'employee_number' => 'EMP001',
                'department' => '開発部',
                'password' => Hash::make('Passw0rd!'),
                'is_admin' => false,
                'license_type' => '普通自動車第一種運転免許',
                'license_number' => '123456789002',
                'license_expiry_date' => Carbon::now()->addMonths(6),
                'insurance_company' => '損保ジャパン',
                'insurance_policy_number' => 'POL-TST-002',
                'insurance_type' => '任意保険',
                'insurance_personal_liability' => '無制限',
                'insurance_property_liability' => '無制限',
            ]
        );
    }
}