<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Vehicle;
use App\Models\Reservation;
use App\Models\OperationRecord;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // 表示する年月（クエリパラメータで指定がない場合は今月）
        $year = $request->input('year', Carbon::now()->year);
        $month = $request->input('month', Carbon::now()->month);

        $startOfMonth = Carbon::create($year, $month, 1)->startOfMonth();
        $endOfMonth = Carbon::create($year, $month, 1)->endOfMonth();

        // 運行記録のステータスが「registered」「pre_drive」「reserved」の車両IDを取得
        $registeredVehicleIds = OperationRecord::whereIn('status', ['registered', 'pre_drive', 'reserved'])
            ->pluck('vehicle_id')
            ->unique();

        // 登録済みの運行記録が存在する車両のみに絞り込む
        $vehicles = Vehicle::whereIn('id', $registeredVehicleIds)->get();

        // 絞り込んだ車両数を1日あたりの最大予約可能数とする（0台の場合は0除算防止のため1とする）
        $totalVehicles = $vehicles->count();
        $maxCapacityPerDay = $totalVehicles > 0 ? $totalVehicles : 1;

        // カレンダー判定用の該当月予約データを取得
        $reservationsForCalendar = Reservation::whereBetween('start_time', [$startOfMonth, $endOfMonth])
            ->get()
            ->groupBy(function($item) {
                return Carbon::parse($item->start_time)->format('Y-m-d');
            });

        // 日付ごとの空き状況および土日祝フラグを計算
        $calendarStatus = [];
        for ($date = $startOfMonth->copy(); $date->lte($endOfMonth); $date->addDay()) {
            $dateStr = $date->format('Y-m-d');
            $count = isset($reservationsForCalendar[$dateStr]) ? $reservationsForCalendar[$dateStr]->count() : 0;

            // 状態の判定ロジック
            if ($count >= $maxCapacityPerDay) {
                $status = 'full';      // 空き無し
            } elseif ($count >= $maxCapacityPerDay * 0.8) {
                $status = 'scarce';    // 極わずか（80%以上埋まっている場合）
            } else {
                $status = 'available'; // 空きあり
            }

            $isSaturday = $date->isSaturday();
            $isSunday = $date->isSunday();
            $isHoliday = $this->isJapaneseHoliday($date);

            // 振替休日の判定（祝日が日曜日の場合、翌月曜日が振替休日）
            if (!$isHoliday && !$isSunday) {
                $prevDay = $date->copy()->subDay();
                if ($prevDay->isSunday() && $this->isJapaneseHoliday($prevDay)) {
                    $isHoliday = true;
                }
            }

            $calendarStatus[$dateStr] = [
                'count' => $count,
                'status' => $status,
                'is_saturday' => $isSaturday,
                'is_sunday' => $isSunday,
                'is_holiday' => $isHoliday,
            ];
        }

        // ① 社有車予約データに識別子を付与
        $reservations = Reservation::with(['user', 'vehicle'])->get()->map(function($item) {
            $item->record_type = 'reservation';
            return $item;
        });

        // ② 運転前登録データのうち、「registered」「pre_drive」「reserved」のものに絞り込んで取得
        $operationRecords = OperationRecord::with(['user', 'vehicle'])
            ->whereIn('status', ['registered', 'pre_drive', 'reserved'])
            ->get()
            ->map(function($item) {
                $item->record_type = 'operation_record';
                
                $item->purpose = $item->destination ?: ($item->notes ?: '（目的・備考なし）');
                
                if ($item->status === 'reserved') {
                    $item->status_label = '予約済み';
                } elseif ($item->status === 'pre_drive') {
                    $item->status_label = '運転前登録済み';
                } else {
                    $item->status_label = '登録済み';
                }
                
                if (empty($item->start_time) && !empty($item->date)) {
                    $item->start_time = $item->date . ' 00:00:00';
                }

                return $item;
            });

        // ③ 両方のデータを結合し、日時順（新しい順）にソート
        $combinedRecords = $reservations->concat($operationRecords)->sortByDesc('start_time')->values();

        return Inertia::render('Dashboard/Dashboard', [
            'auth' => [
                'user' => $request->user(),
            ],
            'vehicles' => $vehicles,
            'reservations' => $combinedRecords,
            'calendarStatus' => $calendarStatus,
            'currentYear' => (int)$year,
            'currentMonth' => (int)$month,
        ]);
    }

    /**
     * 日本の祝日判定用ヘルパーメソッド
     */
    private function isJapaneseHoliday($date)
    {
        $year = $date->year;
        $month = $date->month;
        $day = $date->day;
        $dateStr = $date->format('Y-m-d');

        // 固定祝日
        $fixedHolidays = [
            "{$year}-01-01", // 元日
            "{$year}-02-11", // 建国記念の日
            "{$year}-02-23", // 天皇誕生日
            "{$year}-04-29", // 昭和の日
            "{$year}-05-03", // 憲法記念日
            "{$year}-05-04", // みどりの日
            "{$year}-05-05", // こどもの日
            "{$year}-08-11", // 山の日
            "{$year}-11-03", // 文化の日
            "{$year}-11-23", // 勤労感謝の日
        ];

        if (in_array($dateStr, $fixedHolidays)) {
            return true;
        }

        // 春分の日・秋分の日（簡易計算式）
        $vernalEquinox = floor(20.8431 + 0.242194 * ($year - 1980)) - floor(($year - 1980) / 4);
        $autumnalEquinox = floor(23.2488 + 0.242194 * ($year - 1980)) - floor(($year - 1980) / 4);

        if ($month == 3 && $day == (int)$vernalEquinox) return true;
        if ($month == 9 && $day == (int)$autumnalEquinox) return true;

        // ハッピーマンデー制度
        // 成人の日：1月第2月曜日
        if ($month == 1 && $date->dayOfWeek == Carbon::MONDAY && $day >= 8 && $day <= 14) return true;
        // 海の日：7月第3月曜日
        if ($month == 7 && $date->dayOfWeek == Carbon::MONDAY && $day >= 15 && $day <= 21) return true;
        // 敬老の日：9月第3月曜日
        if ($month == 9 && $date->dayOfWeek == Carbon::MONDAY && $day >= 15 && $day <= 21) return true;
        // スポーツの日：10月第2月曜日
        if ($month == 10 && $date->dayOfWeek == Carbon::MONDAY && $day >= 8 && $day <= 14) return true;

        return false;
    }
}