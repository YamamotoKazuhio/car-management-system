import React from 'react';

export default function MaintenanceModal({ show, onClose, form, editingMaintenance, selectedVehicle, onSubmit }) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
                <h2 className="text-lg font-bold mb-2">{editingMaintenance ? 'メンテナンス記録の編集' : 'メンテナンス記録の追加'}</h2>
                <p className="text-xs text-gray-500 mb-4">対象車両: {selectedVehicle?.car_model}</p>
                <form onSubmit={onSubmit}>
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700">実施日</label>
                        <input
                            type="date"
                            value={form.data.maintenance_date}
                            onChange={(e) => form.setData('maintenance_date', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                        />
                        {form.errors.maintenance_date && <div className="text-red-500 text-xs mt-1">{form.errors.maintenance_date}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700">整備種類</label>
                        <input
                            type="text"
                            value={form.data.type}
                            onChange={(e) => form.setData('type', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                            placeholder="例: 車検, オイル交換, タイヤ交換"
                        />
                        {form.errors.type && <div className="text-red-500 text-xs mt-1">{form.errors.type}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700">費用 (円)</label>
                        <input
                            type="number"
                            value={form.data.cost}
                            onChange={(e) => form.setData('cost', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                            placeholder="例: 15000"
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">作業内容・詳細</label>
                        <textarea
                            value={form.data.details}
                            onChange={(e) => form.setData('details', e.target.value)}
                            className="w-full border rounded p-2 text-sm"
                            rows="3"
                            placeholder="整備内容を記入してください"
                        ></textarea>
                        {form.errors.details && <div className="text-red-500 text-xs mt-1">{form.errors.details}</div>}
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
                            className="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700"
                        >
                            {editingMaintenance ? '更新' : '登録'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}