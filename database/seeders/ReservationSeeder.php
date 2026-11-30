<?php

namespace Database\Seeders;

use App\Models\Reservation;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ReservationSeeder extends Seeder
{
    public function run(): void
    {
        $testUser = User::where('email', 'test@example.com')->first();
        $prius = Vehicle::where('vehicle_number', 'CAR-001')->first();

        if ($testUser && $prius) {
            Reservation::create([
                'user_id' => $testUser->id,
                'vehicle_id' => $prius->id,
                'start_time' => Carbon::now()->addDays(1)->setHour(9)->setMinute(0),
                'end_time' => Carbon::now()->addDays(1)->setHour(17)->setMinute(0),
                'purpose' => '取引先訪問および現地打合せ',
                'status' => 'confirmed',
                'notes' => '直帰予定',
            ]);
        }
    }
}