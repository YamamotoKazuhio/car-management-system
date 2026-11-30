<?php

namespace Database\Seeders;

use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class VehicleSeeder extends Seeder
{
    public function run(): void
    {
        $vehicles = [
            [
                'car_model' => 'トヨタ プリウス',
                'license_plate' => '前橋 300 あ 12-34',
                'vehicle_number' => 'CAR-001',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(8),
                'insurance_company' => '三井住友海上',
                'insurance_policy_number' => 'INS-CAR-001',
                'insurance_expiry_date' => Carbon::now()->addYear(),
                'status' => '利用可能',
                'notes' => 'ETC・ドライブレコーダー標準装備',
            ],
            [
                'car_model' => 'ホンダ N-BOX',
                'license_plate' => '群馬 580 い 56-78',
                'vehicle_number' => 'CAR-002',
                'capacity' => 4,
                'inspection_expiry_date' => Carbon::now()->addYear(),
                'insurance_company' => '三井住友海上',
                'insurance_policy_number' => 'INS-CAR-002',
                'insurance_expiry_date' => Carbon::now()->addYear(),
                'status' => '利用可能',
                'notes' => '近距離移動用・禁煙車',
            ],
            [
                'car_model' => '日産 ノート',
                'license_plate' => '前橋 300 う 90-12',
                'vehicle_number' => 'CAR-003',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(5),
                'insurance_company' => '東京海上日動',
                'insurance_policy_number' => 'INS-CAR-003',
                'insurance_expiry_date' => Carbon::now()->addMonths(10),
                'status' => '利用可能',
                'notes' => 'e-POWER搭載・低燃費車',
            ],
            [
                'car_model' => 'トヨタ アクア',
                'license_plate' => '群馬 300 え 34-56',
                'vehicle_number' => 'CAR-004',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(2),
                'insurance_company' => '損保ジャパン',
                'insurance_policy_number' => 'INS-CAR-004',
                'insurance_expiry_date' => Carbon::now()->addMonths(6),
                'status' => '利用可能',
                'notes' => '営業回り用',
            ],
            [
                'car_model' => 'スバル フォレスター',
                'license_plate' => '前橋 302 お 78-90',
                'vehicle_number' => 'CAR-005',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(11),
                'insurance_company' => '三井住友海上',
                'insurance_policy_number' => 'INS-CAR-005',
                'insurance_expiry_date' => Carbon::now()->addYear(),
                'status' => '利用可能',
                'notes' => '4WD・山間部や雪道での視察用',
            ],
            [
                'car_model' => 'トヨタ アルファード',
                'license_plate' => '群馬 301 か 11-22',
                'vehicle_number' => 'CAR-006',
                'capacity' => 7,
                'inspection_expiry_date' => Carbon::now()->addMonths(7),
                'insurance_company' => '東京海上日動',
                'insurance_policy_number' => 'INS-CAR-006',
                'insurance_expiry_date' => Carbon::now()->addMonths(9),
                'status' => '利用可能',
                'notes' => '大人数での出張・役員送迎用',
            ],
            [
                'car_model' => 'ダイハツ ハイゼットカーゴ',
                'license_plate' => '群馬 480 き 33-44',
                'vehicle_number' => 'CAR-007',
                'capacity' => 2,
                'inspection_expiry_date' => Carbon::now()->addMonths(4),
                'insurance_company' => '損保ジャパン',
                'insurance_policy_number' => 'INS-CAR-007',
                'insurance_expiry_date' => Carbon::now()->addMonths(8),
                'status' => '利用可能',
                'notes' => '荷物運搬・資材運送用',
            ],
            [
                'car_model' => 'ホンダ フィット',
                'license_plate' => '前橋 300 く 55-66',
                'vehicle_number' => 'CAR-008',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(10),
                'insurance_company' => '三井住友海上',
                'insurance_policy_number' => 'INS-CAR-008',
                'insurance_expiry_date' => Carbon::now()->addYear(),
                'status' => '利用可能',
                'notes' => '一般業務・マルチユース',
            ],
            [
                'car_model' => 'マツダ CX-5',
                'license_plate' => '群馬 302 け 77-88',
                'vehicle_number' => 'CAR-009',
                'capacity' => 5,
                'inspection_expiry_date' => Carbon::now()->addMonths(1),
                'insurance_company' => '東京海上日動',
                'insurance_policy_number' => 'INS-CAR-009',
                'insurance_expiry_date' => Carbon::now()->addMonths(5),
                'status' => '利用可能',
                'notes' => '中長距離の出張用',
            ],
            [
                'car_model' => 'スズキ スペーシア',
                'license_plate' => '前橋 580 こ 99-00',
                'vehicle_number' => 'CAR-010',
                'capacity' => 4,
                'inspection_expiry_date' => Carbon::now()->addMonths(9),
                'insurance_company' => '損保ジャパン',
                'insurance_policy_number' => 'INS-CAR-010',
                'insurance_expiry_date' => Carbon::now()->addMonths(11),
                'status' => '利用可能',
                'notes' => '市内回り・小回り重視',
            ],
        ];

        foreach ($vehicles as $vehicle) {
            Vehicle::updateOrCreate(
                ['vehicle_number' => $vehicle['vehicle_number']], // 検索キー（管理番号が同じなら上書き）
                $vehicle // 更新・作成するデータ
            );
        }
    }
}