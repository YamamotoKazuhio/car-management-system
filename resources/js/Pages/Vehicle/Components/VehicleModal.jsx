import React from 'react';

export default function VehicleModal({ show, onClose, form, editingVehicle, onSubmit }) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                <h2 className="text-lg font-bold mb-4">{editingVehicle ? '車両情報編集' : '新規車両登録'}</h2>
                <form onSubmit={onSubmit}>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">車種名</label>
                            <input
                                type="text"
                                value={form.data.car_model}
                                onChange={(e) => form.setData('car_model', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                placeholder="例: トヨタ プリウス"
                            />
                            {form.errors.car_model && <div className="text-red-500 text-xs mt-1">{form.errors.car_model}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">管理番号</label>
                            <input
                                type="text"
                                value={form.data.vehicle_number}
                                onChange={(e) => form.setData('vehicle_number', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                placeholder="例: CAR-001"
                            />
                            {form.errors.vehicle_number && <div className="text-red-500 text-xs mt-1">{form.errors.vehicle_number}</div>}
                        </div>
                    </div>
                    {/* 乗車定員フィールドを追加 */}
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700">乗車定員 (名)</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={form.data.capacity}
                            onChange={(e) => form.setData('capacity', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                            placeholder="例: 5"
                        />
                        {form.errors.capacity && <div className="text-red-500 text-xs mt-1">{form.errors.capacity}</div>}
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">ナンバープレート</label>
                            <input
                                type="text"
                                value={form.data.license_plate}
                                onChange={(e) => form.setData('license_plate', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                placeholder="例: 前橋 300 あ 12-34"
                            />
                            {form.errors.license_plate && <div className="text-red-500 text-xs mt-1">{form.errors.license_plate}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">車検満了日</label>
                            <input
                                type="date"
                                value={form.data.inspection_expiry_date}
                                onChange={(e) => form.setData('inspection_expiry_date', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                            />
                            {form.errors.inspection_expiry_date && <div className="text-red-500 text-xs mt-1">{form.errors.inspection_expiry_date}</div>}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">保険会社</label>
                            <input
                                type="text"
                                value={form.data.insurance_company}
                                onChange={(e) => form.setData('insurance_company', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">保険満了日</label>
                            <input
                                type="date"
                                value={form.data.insurance_expiry_date}
                                onChange={(e) => form.setData('insurance_expiry_date', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                            />
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700">ステータス</label>
                        <select
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                        >
                            <option value="available">利用可能</option>
                            <option value="maintenance">メンテナンス中</option>
                            <option value="in_use">利用中</option>
                            <option value="unavailable">利用不可</option>
                        </select>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">備考</label>
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                            rows="2"
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                        >
                            {editingVehicle ? '更新' : '登録'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}