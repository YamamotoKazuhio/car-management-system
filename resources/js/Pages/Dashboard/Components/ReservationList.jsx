import React from 'react';
import { router } from '@inertiajs/react';

export default function ReservationList({ reservations, auth, onOpenDetailModal }) {
    // 「確認」ボタンが押されたときのハンドラ
    const handleCheck = (res, e) => {
        e.stopPropagation();

        if (res.record_type === 'reservation') {
            // 社有車予約（Reservationモデル）の場合はダッシュボード側の詳細モーダルを開く
            onOpenDetailModal(res);
        } else if (res.record_type === 'operation_record') {
            // ①の運行記録・登録画面（/operation-records）へ、対象のIDをクエリパラメータとして渡して遷移
            router.visit(`/operation-records?edit=${res.id}`);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">運行記録・予約一覧</h2>
            {reservations.length === 0 ? (
                <p className="text-gray-500 text-sm">登録されている運行記録・予約はありません。</p>
            ) : (
                <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                    {reservations.map((res) => {
                        const isReservation = res.record_type === 'reservation';
                        
                        let badgeText = '社有車予約';
                        let badgeColor = 'bg-blue-100 text-blue-800 border-blue-200';

                        if (!isReservation) {
                            if (res.status === 'reserved') {
                                badgeText = '予約済み';
                                badgeColor = 'bg-blue-100 text-blue-800 border-blue-200';
                            } else if (res.status === 'pre_drive') {
                                badgeText = '運転前登録済み';
                                badgeColor = 'bg-purple-100 text-purple-800 border-purple-200';
                            } else {
                                badgeText = res.status_label || '完了・登録済み';
                                badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';
                            }
                        } else {
                            badgeText = res.status_label || '予約済み';
                        }

                        return (
                            <li key={`${res.record_type}-${res.id}`} className="py-3 flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${badgeColor}`}>
                                            {badgeText}
                                        </span>
                                        <p className="font-medium text-sm text-gray-800">
                                            目的: {res.purpose || res.notes || '（目的・備考なし）'}
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {res.start_time} 〜 {res.end_time}
                                    </p>
                                    <div className="flex gap-3 mt-1 text-xs text-gray-400">
                                        {res.vehicle && (
                                            <span>車両: {res.vehicle.car_model} ({res.vehicle.license_plate})</span>
                                        )}
                                        {res.user && (
                                            <span>登録者: {res.user.name}</span>
                                        )}
                                    </div>
                                </div>
                                {(auth.user.is_admin || res.user_id === auth.user.id) && (
                                    <button
                                        type="button"
                                        onClick={(e) => handleCheck(res, e)}
                                        className="text-xs bg-gray-200 text-gray-700 hover:bg-gray-300 px-3 py-1.5 rounded transition font-medium cursor-pointer shrink-0 ml-4"
                                    >
                                        確認
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}