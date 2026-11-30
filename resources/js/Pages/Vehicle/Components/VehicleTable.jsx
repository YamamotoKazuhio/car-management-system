import React from 'react';

export default function VehicleTable({
    vehicles,
    onOpenMaintenance,
    onEditVehicle,
    onDeleteVehicle,
    onOpenEditMaintenance,
    onDeleteMaintenance,
}) {
    // 車検満了日の状態を判定するヘルパー関数
    const getInspectionStatus = (expiryDateStr) => {
        if (!expiryDateStr) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(expiryDateStr);
        expiry.setHours(0, 0, 0, 0);

        const ninetyDaysLater = new Date(today);
        ninetyDaysLater.setDate(ninetyDaysLater.getDate() + 90);

        if (expiry < today) {
            return { label: '無車検', status: 'unavailable', className: 'bg-red-100 text-red-800 border-red-300' };
        } else if (expiry <= ninetyDaysLater) {
            return { label: '要車検', status: 'warning', className: 'bg-orange-100 text-orange-800 border-orange-300' };
        }
        return null;
    };

    // ステータス表示のラベルとスタイルを決定するヘルパー
    const getStatusDisplay = (status, inspectionStatus) => {
        // 無車検の場合は強制的に「利用不可」とする
        if (inspectionStatus && inspectionStatus.status === 'unavailable') {
            return { label: '利用不可', className: 'bg-red-100 text-red-800 border-red-300 font-bold' };
        }

        switch (status) {
            case 'available':
                return { label: '利用可能', className: 'bg-green-100 text-green-800' };
            case 'maintenance':
                return { label: 'メンテナンス中', className: 'bg-yellow-100 text-yellow-800' };
            case 'in_use':
                return { label: '利用中', className: 'bg-blue-100 text-blue-800' };
            case 'unavailable':
                return { label: '利用不可', className: 'bg-red-100 text-red-800' };
            default:
                return { label: status, className: 'bg-gray-100 text-gray-800' };
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vehicles.map((vehicle) => {
                const expiryDate = vehicle.inspection_expiry_date ? vehicle.inspection_expiry_date.substring(0, 10) : null;
                const inspectionStatus = getInspectionStatus(expiryDate);
                const statusInfo = getStatusDisplay(vehicle.status, inspectionStatus);

                return (
                    <div key={vehicle.id} className="bg-white rounded-lg shadow p-5 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded font-bold mr-2">{vehicle.vehicle_number}</span>
                                    <h2 className="text-lg font-bold text-gray-900 inline">{vehicle.car_model}</h2>
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                    {/* 車検ステータスバッジ（無車検 / 要車検） */}
                                    {inspectionStatus && (
                                        <span className={`px-2 py-1 text-xs rounded border font-bold ${inspectionStatus.className}`}>
                                            {inspectionStatus.label}
                                        </span>
                                    )}
                                    {/* ステータスバッジ */}
                                    <span className={`px-2 py-1 text-xs rounded border font-bold ${statusInfo.className}`}>
                                        {statusInfo.label}
                                    </span>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1 mb-4">
                                <p><strong>ナンバー:</strong> {vehicle.license_plate}</p>
                                <p><strong>乗車定員:</strong> {vehicle.capacity ? `${vehicle.capacity} 名` : '未設定'}</p>
                                <p>
                                    <strong>車検満了日:</strong> {expiryDate || '未設定'}
                                    {inspectionStatus && (
                                        <span className={`ml-2 text-xs font-bold ${inspectionStatus.className.replace(/bg-.*?-100/, '').replace(/border-.*?-300/, '')}`}>
                                            ({inspectionStatus.label})
                                        </span>
                                    )}
                                </p>
                                <p><strong>保険会社:</strong> {vehicle.insurance_company || '未登録'} ({vehicle.insurance_expiry_date ? vehicle.insurance_expiry_date.substring(0, 10) : '期日未設定'})</p>
                                <p><strong>備考:</strong> {vehicle.notes || 'なし'}</p>
                            </div>

                            {/* メンテナンス履歴簡易表示 */}
                            <div className="border-t pt-3 mb-4">
                                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">直近のメンテナンス履歴</h3>
                                {vehicle.maintenances && vehicle.maintenances.length > 0 ? (
                                    <ul className="text-xs space-y-2 text-gray-600">
                                        {vehicle.maintenances.slice(-3).map((m) => (
                                            <li key={m.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                                <div>
                                                    <span className="font-bold">[{m.maintenance_date.substring(0, 10)}] {m.type}</span>
                                                    <span className="ml-2 text-gray-500">¥{m.cost ? m.cost.toLocaleString() : 0}</span>
                                                </div>
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => onOpenEditMaintenance(vehicle, m)}
                                                        className="text-indigo-600 hover:text-indigo-900 px-1 py-0.5 rounded text-[11px] bg-indigo-50"
                                                    >
                                                        編集
                                                    </button>
                                                    <button
                                                        onClick={() => onDeleteMaintenance(m.id)}
                                                        className="text-red-600 hover:text-red-900 px-1 py-0.5 rounded text-[11px] bg-red-50"
                                                    >
                                                        削除
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-gray-400">メンテナンス履歴はありません</p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 border-t pt-3">
                            <button
                                onClick={() => onOpenMaintenance(vehicle)}
                                className="bg-purple-600 text-white px-3 py-1.5 rounded text-xs hover:bg-purple-700"
                            >
                                メンテナンス記録追加
                            </button>
                            <button
                                onClick={() => onEditVehicle(vehicle)}
                                className="bg-indigo-600 text-white px-3 py-1.5 rounded text-xs hover:bg-indigo-700"
                            >
                                編集
                            </button>
                            <button
                                onClick={() => onDeleteVehicle(vehicle)}
                                className="bg-red-600 text-white px-3 py-1.5 rounded text-xs hover:bg-red-700"
                            >
                                削除
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}