import React from 'react';

export default function CreateModal({ show, onClose, form, vehicles, onVehicleChange, calculatedTotalMileage, onSubmit }) {
    if (!show) return null;

    const handleFormSubmit = (e, statusType) => {
        e.preventDefault();

        // 親コンポーネントの onSubmit へ statusType とコールバックを渡す
        onSubmit(e, statusType, {
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold text-gray-800 mb-4">運行記録の新規登録</h3>
                
                <form onSubmit={(e) => handleFormSubmit(e, 'registered')} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">車両選択 <span className="text-red-500">*</span></label>
                        <select
                            value={form.data.vehicle_id}
                            onChange={(e) => onVehicleChange(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        >
                            {vehicles.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.car_model} ({v.license_plate})
                                </option>
                            ))}
                        </select>
                        {form.errors.vehicle_id && <p className="text-red-500 text-xs mt-1">{form.errors.vehicle_id}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者部署名</label>
                            <input
                                type="text"
                                value={form.data.department}
                                onChange={(e) => form.setData('department', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {form.errors.department && <p className="text-red-500 text-xs mt-1">{form.errors.department}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者名</label>
                            <input
                                type="text"
                                value={form.data.user_name}
                                onChange={(e) => form.setData('user_name', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {form.errors.user_name && <p className="text-red-500 text-xs mt-1">{form.errors.user_name}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用日 <span className="text-red-500">*</span></label>
                        <input
                            type="date"
                            value={form.data.date}
                            onChange={(e) => form.setData('date', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {form.errors.date && <p className="text-red-500 text-xs mt-1">{form.errors.date}</p>}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                利用前 (km) <span className="text-xs text-gray-400">（自動）</span>
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.data.start_mileage}
                                disabled
                                className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-500 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用後 (km)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.data.end_mileage}
                                onChange={(e) => form.setData('end_mileage', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {form.errors.end_mileage && <p className="text-red-500 text-xs mt-1">{form.errors.end_mileage}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用距離</label>
                            <div className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm font-bold text-gray-700 flex items-center">
                                {calculatedTotalMileage()} km
                            </div>
                        </div>
                    </div>

                    {/* 健康状態・乗務前点呼チェックセクション */}
                    <div className="border-t pt-4 mt-4 bg-gray-50 p-4 rounded-lg">
                        <h4 className="text-sm font-bold text-gray-800 mb-3">乗務前点呼・健康状態確認（運転前・仮登録時も必須）</h4>
                        
                        <div className="mb-3">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.alcohol_check || false}
                                    onChange={(e) => form.setData('alcohol_check', e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500 h-4 w-4"
                                    required // ★ 追加：チェックボックスの必須化
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    アルコールチェック実施済み（異常なし） <span className="text-red-500">*</span>
                                </span>
                            </label>
                            {form.errors.alcohol_check && <p className="text-red-500 text-xs mt-1">{form.errors.alcohol_check}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    体温 (℃) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="35.0"
                                    max="37.4"
                                    placeholder="36.5"
                                    value={form.data.body_temperature || ''}
                                    onChange={(e) => form.setData('body_temperature', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    required // ★ 追加：体温入力の必須化
                                />
                                <p className="text-xs text-gray-500 mt-1">※35.0℃〜37.4℃が対象</p>
                                {form.errors.body_temperature && <p className="text-red-500 text-xs mt-1">{form.errors.body_temperature}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    直近の睡眠時間 (h) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    placeholder="7.0"
                                    value={form.data.sleep_hours || ''}
                                    onChange={(e) => form.setData('sleep_hours', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    required // ★ 追加：睡眠時間入力の必須化
                                />
                                <p className="text-xs text-gray-500 mt-1">※6時間以上が必要</p>
                                {form.errors.sleep_hours && <p className="text-red-500 text-xs mt-1">{form.errors.sleep_hours}</p>}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">行先・訪問先</label>
                        <input
                            type="text"
                            value={form.data.destination}
                            onChange={(e) => form.setData('destination', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {form.errors.destination && <p className="text-red-500 text-xs mt-1">{form.errors.destination}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">同乗者</label>
                        <input
                            type="text"
                            value={form.data.passengers}
                            onChange={(e) => form.setData('passengers', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {form.errors.passengers && <p className="text-red-500 text-xs mt-1">{form.errors.passengers}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">備考</label>
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            rows="2"
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        ></textarea>
                        {form.errors.notes && <p className="text-red-500 text-xs mt-1">{form.errors.notes}</p>}
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-3 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400 transition"
                        >
                            キャンセル
                        </button>
                        <button
                            type="button"
                            onClick={(e) => handleFormSubmit(e, 'draft')}
                            disabled={form.processing}
                            className="bg-yellow-600 text-white px-4 py-2 rounded text-sm hover:bg-yellow-700 transition disabled:opacity-50"
                        >
                            仮登録する（運転前）
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            登録する（全項目必須）
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}