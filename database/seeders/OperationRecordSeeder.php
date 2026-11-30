<?php

namespace Database\Seeders;

use App\Models\OperationRecord;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class OperationRecordSeeder extends Seeder
{
    public function run(): void
    {
        $testUser = User::where('email', 'test@example.com')->first();
        $prius = Vehicle::where('vehicle_number', 'CAR-001')->first();

        if ($testUser && $prius) {
            OperationRecord::create([
                'user_id' => $testUser->id,
                'vehicle_id' => $prius->id,
                'department' => $testUser->department,
                'user_name' => $testUser->name,
                'date' => Carbon::now()->subDays(2)->toDateString(),
                'start_mileage' => 15000.0,
                'end_mileage' => 15085.0,
                'total_mileage' => 85.0,
                'destination' => '高崎支社および周辺顧客回り',
                'passengers' => '鈴木',
                'notes' => 'ガソリン満タン返し完了。異常なし',
                'status' => 'registered',
                'alcohol_check' => true,
                'body_temperature' => 36.5,
                'sleep_hours' => 7.0,
            ]);
        }
    }
}