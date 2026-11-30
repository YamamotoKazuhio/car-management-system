<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ReservationController extends Controller
{
    public function store(Request $request)
    {
        // バリデーション
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
            'purpose' => 'required|string|max:255',
        ]);

        // 予約の保存
        Reservation::create([
            'user_id' => Auth::id(),
            'vehicle_id' => $validated['vehicle_id'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'purpose' => $validated['purpose'],
        ]);

        // ダッシュボードへリダイレクト（Inertiaが自動でデータを再取得します）
        return redirect()->back()->with('success', '予約が完了しました。');
    }

    /**
     * 予約内容の更新
     */
    public function update(Request $request, Reservation $reservation)
    {
        // 本人または管理者のみ更新可能
        if (Auth::id() !== $reservation->user_id && !Auth::user()->is_admin) {
            abort(403);
        }

        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
            'purpose' => 'required|string|max:255',
        ]);

        $reservation->update($validated);

        return redirect()->back()->with('success', '予約内容を更新しました。');
    }

    public function destroy(Reservation $reservation)
    {
        // 本人または管理者のみ削除可能にするガード（任意）
        if (Auth::id() !== $reservation->user_id && !Auth::user()->is_admin) {
            abort(403);
        }

        $reservation->delete();

        return redirect()->back()->with('success', '予約をキャンセルしました。');
    }
}
