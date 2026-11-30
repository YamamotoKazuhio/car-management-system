<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Vehicle;
use App\Models\OperationRecord;
use Carbon\Carbon;

class OperationRecordController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('OperationRecord/Index', [
            'auth' => [
                'user' => $request->user(),
            ],
            'vehicles' => Vehicle::all(),
            'records' => OperationRecord::with('vehicle')->latest()->get(),
        ]);
    }

    /**
     * 運行記録・予約の編集（確認）画面を表示
     */
    public function edit(Request $request, OperationRecord $operationRecord)
    {
        $user = $request->user();
        if (!$user->is_admin && $operationRecord->user_id !== $user->id) {
            abort(403, '権限がありません。');
        }

        return Inertia::render('OperationRecord/Edit', [
            'auth' => [
                'user' => $user,
            ],
            'vehicles' => Vehicle::all(),
            'record' => $operationRecord->load('vehicle'),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        // 運転免許証の有効期限切れチェック
        if ($user && $user->license_expiry_date) {
            $expiryDate = Carbon::parse($user->license_expiry_date);
            if ($expiryDate->isPast()) {
                return back()->withErrors([
                    'user_name' => '運転免許証の有効期限が切れているため、社有車を予約・登録できません。'
                ]);
            }
        }

        $status = $request->input('status', 'reserved'); // reserved: 予約済み, pre_drive: 運転前登録済み, completed/registered: 完了

        $rules = [
            'vehicle_id' => 'required|exists:vehicles,id',
            'department' => 'required|string|max:255',
            'user_name' => 'required|string|max:255',
            'date' => 'required|date',
            'destination' => 'required|string|max:255',
            'passengers' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ];

        // ステータスごとの追加バリデーション
        if ($status === 'pre_drive' || $status === 'completed' || $status === 'registered') {
            $rules['alcohol_check'] = 'required|accepted';
            $rules['body_temperature'] = 'required|numeric|min:35.0|max:37.4';
            $rules['sleep_hours'] = 'required|numeric|min:6.0|max:24.0';
        }

        if ($status === 'completed' || $status === 'registered') {
            $rules['start_mileage'] = 'required|numeric|min:0';
            $rules['end_mileage'] = 'required|numeric|gte:start_mileage';
        }

        $request->validate($rules, [
            'alcohol_check.accepted' => 'アルコールチェックが未実施、またはアルコールが検知されたため登録できません。',
            'body_temperature.min' => '体温が低すぎます（35.0℃以上で入力してください）。',
            'body_temperature.max' => '体温が37.5℃以上のため、運行できません。',
            'sleep_hours.min' => '睡眠時間が6時間未満のため、運行できません。',
            'end_mileage.gte' => '利用後メーターは利用前メーター以上の値を入力してください。',
        ]);

        $start = $request->input('start_mileage');
        $end = $request->input('end_mileage');
        $totalMileage = ($start !== null && $end !== null) ? max(0, $end - $start) : null;

        // DB保存時のステータス正規化（registered が送られてきた場合は completed に合わせるか保持）
        $saveStatus = ($status === 'registered') ? 'completed' : $status;

        OperationRecord::create([
            'vehicle_id' => $request->vehicle_id,
            'user_id' => $user->id,
            'department' => $request->department,
            'user_name' => $request->user_name,
            'date' => $request->date,
            'start_mileage' => $start,
            'end_mileage' => $end,
            'total_mileage' => $totalMileage,
            'destination' => $request->destination,
            'passengers' => $request->passengers,
            'notes' => $request->notes,
            'status' => $saveStatus,
            'alcohol_check' => $request->boolean('alcohol_check'),
            'body_temperature' => $request->body_temperature,
            'sleep_hours' => $request->sleep_hours,
        ]);

        $messages = [
            'reserved' => '社有車を予約しました。',
            'pre_drive' => '運転前登録（点呼）を完了しました。',
            'completed' => '運転後記録を登録し、完了しました。',
            'registered' => '運転後記録を登録し、完了しました。',
        ];

        return redirect()->route('operation-records.index')->with('success', $messages[$status] ?? '登録しました。');
    }

    public function update(Request $request, OperationRecord $operationRecord)
    {
        $user = $request->user();
        if (!$user->is_admin && $operationRecord->user_id !== $user->id) {
            abort(403, '権限がありません。');
        }

        // 運転免許証の有効期限切れチェック
        if ($user && $user->license_expiry_date) {
            $expiryDate = Carbon::parse($user->license_expiry_date);
            if ($expiryDate->isPast()) {
                return back()->withErrors([
                    'user_name' => '運転免許証の有効期限が切れているため、社有車を予約・登録できません。'
                ]);
            }
        }

        $status = $request->input('status', $operationRecord->status);

        $rules = [
            'vehicle_id' => 'required|exists:vehicles,id',
            'department' => 'required|string|max:255',
            'user_name' => 'required|string|max:255',
            'date' => 'required|date',
            'destination' => 'required|string|max:255',
            'passengers' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ];

        // 運転前登録済み または 完了状態へ移行・更新する場合のバリデーション
        if ($status === 'pre_drive' || $status === 'completed' || $status === 'registered') {
            $rules['alcohol_check'] = 'required|accepted';
            $rules['body_temperature'] = 'required|numeric|min:35.0|max:37.4';
            $rules['sleep_hours'] = 'required|numeric|min:6.0|max:24.0';
        }

        // 完了状態へ移行・更新する場合のメーターバリデーション
        if ($status === 'completed' || $status === 'registered') {
            $rules['start_mileage'] = 'required|numeric|min:0';
            $rules['end_mileage'] = 'required|numeric|gte:start_mileage';
        }

        $request->validate($rules, [
            'alcohol_check.accepted' => 'アルコールチェックが未実施、またはアルコールが検知されたため登録できません。',
            'body_temperature.min' => '体温が低すぎます（35.0℃以上で入力してください）。',
            'body_temperature.max' => '体温が37.5℃以上のため、運行できません。',
            'sleep_hours.min' => '睡眠時間が6時間未満のため、運行できません。',
            'end_mileage.gte' => '利用後メーターは利用前メーター以上の値を入力してください。',
        ]);

        $start = $request->input('start_mileage');
        $end = $request->input('end_mileage');
        $totalMileage = ($start !== null && $end !== null) ? max(0, $end - $start) : null;

        $saveStatus = ($status === 'registered') ? 'completed' : $status;

        $operationRecord->update([
            'vehicle_id' => $request->vehicle_id,
            'department' => $request->department,
            'user_name' => $request->user_name,
            'date' => $request->date,
            'start_mileage' => $start,
            'end_mileage' => $end,
            'total_mileage' => $totalMileage,
            'destination' => $request->destination,
            'passengers' => $request->passengers,
            'notes' => $request->notes,
            'status' => $saveStatus,
            'alcohol_check' => $request->boolean('alcohol_check'),
            'body_temperature' => $request->body_temperature,
            'sleep_hours' => $request->sleep_hours,
        ]);

        $messages = [
            'reserved' => '運行記録を予約状態に更新しました。',
            'pre_drive' => '運転前登録を完了しました。',
            'completed' => '運行記録を完了しました。',
        ];

        return redirect()->route('operation-records.index')->with('success', $messages[$saveStatus] ?? '運行記録を更新しました。');
    }

    public function destroy(Request $request, OperationRecord $operationRecord)
    {
        if (!$request->user()->is_admin) {
            abort(403, '管理者のみ削除が可能です。');
        }
        $operationRecord->delete();
        return redirect()->route('operation-records.index')->with('success', '運行記録を削除しました。');
    }

    public function export()
    {
        $fileName = 'operation_records_' . date('Y-m-d') . '.csv';
        $records = OperationRecord::with('vehicle')->latest()->get();

        $headers = [
            "Content-type" => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($file, [
                'ID', '状態', '利用日', '車両名', 'ナンバー', '利用者部署', '利用者名', 
                '利用前(km)', '利用後(km)', '利用距離(km)', '行先', '同乗者', 'アルコールチェック', '体温(℃)', '睡眠時間(h)', '備考'
            ]);
            foreach ($records as $record) {
                // CSV出力時のステータス表示名マッピング
                $statusLabel = match($record->status) {
                    'reserved' => '予約済み',
                    'pre_drive' => '運転前登録済み',
                    'completed', 'registered' => '完了',
                    default => $record->status,
                };

                fputcsv($file, [
                    $record->id,
                    $statusLabel,
                    $record->date,
                    $record->vehicle ? $record->vehicle->car_model : '',
                    $record->vehicle ? $record->vehicle->license_plate : '',
                    $record->department,
                    $record->user_name,
                    $record->start_mileage,
                    $record->end_mileage,
                    $record->total_mileage,
                    $record->destination,
                    $record->passengers,
                    $record->alcohol_check ? '異常なし' : '未/異常あり',
                    $record->body_temperature,
                    $record->sleep_hours,
                    $record->notes,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
