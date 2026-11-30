import React from 'react';

export default function OperationRecordTable({ records, auth, onEdit, onDelete, onProceed }) {
    return (
        <div className="bg-white p-6 rounded-lg shadow overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">運行記録一覧</h2>
            {records.length === 0 ? (
                <p className="text-gray-500 text-sm">現在、登録されている運行記録はありません。</p>
            ) : (
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600 border-b">
                            <th className="p-3">状態</th>
                            <th className="p-3">利用日</th>
                            <th className="p-3">車両</th>
                            <th className="p-3">利用者</th>
                            <th className="p-3">行先</th>
                            <th className="p-3">利用距離</th>
                            <th className="p-3">同乗者</th>
                            <th className="p-3 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {records.map((record) => {
                            const canEdit = auth.user.is_admin || record.user_id === auth.user.id;
                            const canDelete = Boolean(auth.user.is_admin);

                            // ステータスに応じた表示内容の設定
                            let statusBadge = { text: '予約済み', class: 'bg-yellow-100 text-yellow-800' };
                            if (record.status === 'pre_drive') {
                                statusBadge = { text: '運転前登録済み', class: 'bg-blue-100 text-blue-800' };
                            } else if (record.status === 'registered' || record.status === 'completed') {
                                statusBadge = { text: '完了', class: 'bg-green-100 text-green-800' };
                            }

                            return (
                                <tr key={record.id} className="hover:bg-gray-50">
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs rounded font-medium ${statusBadge.class}`}>
                                            {statusBadge.text}
                                        </span>
                                    </td>
                                    <td className="p-3">{record.date}</td>
                                    <td className="p-3">{record.vehicle ? record.vehicle.car_model : '不明'}</td>
                                    <td className="p-3">{record.department} / {record.user_name}</td>
                                    <td className="p-3">{record.destination}</td>
                                    <td className="p-3 font-bold">{record.total_mileage !== null ? `${record.total_mileage} km` : '-'}</td>
                                    <td className="p-3 text-gray-500">{record.passengers || '-'}</td>
                                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                                        
                                        {/* 1. 予約済みの場合：「運転前登録」ボタンを表示 */}
                                        {canEdit && record.status === 'reserved' && (
                                            <button
                                                onClick={() => onProceed(record, 'pre_drive')}
                                                className="bg-emerald-600 text-white hover:bg-emerald-700 px-2.5 py-1 rounded text-xs font-medium transition"
                                            >
                                                運転前登録
                                            </button>
                                        )}

                                        {/* 2. 運転前登録済みの場合：「運転後登録」ボタンを表示 */}
                                        {canEdit && record.status === 'pre_drive' && (
                                            <button
                                                onClick={() => onProceed(record, 'registered')}
                                                className="bg-indigo-600 text-white hover:bg-indigo-700 px-2.5 py-1 rounded text-xs font-medium transition"
                                            >
                                                運転後登録
                                            </button>
                                        )}

                                        {/* 共通の「編集」ボタン */}
                                        {canEdit && (
                                            <button
                                                onClick={() => onEdit(record)}
                                                className="bg-gray-200 text-gray-700 hover:bg-gray-300 px-2.5 py-1 rounded text-xs font-medium transition"
                                            >
                                                編集
                                            </button>
                                        )}

                                        {/* 共通の「削除」ボタン */}
                                        {canDelete && (
                                            <button
                                                onClick={() => onDelete(record.id)}
                                                className="bg-red-600 text-white hover:bg-red-700 px-2.5 py-1 rounded text-xs font-medium transition"
                                            >
                                                削除
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}