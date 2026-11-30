import React from 'react';

export default function PostDriveModal({ show, onClose, form, calculatedTotalMileage, onSubmit }) {
    if (!show) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(e, 'registered', {
            onSuccess: () => { form.reset(); onClose(); }
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold text-gray-800 mb-4">運転後登録</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">車両</label>
                        <input
                            type="text"
                            value={form.data.vehicle_name_display || ''}
                            disabled
                            className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者部署名</label>
                            <input
                                type="text"
                                value={form.data.department}
                                disabled
                                className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者名</label>
                            <input
                                type="text"
                                value={form.data.user_name}
                                disabled
                                className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用日</label>
                        <input
                            type="date"
                            value={form.data.date}
                            disabled
                            className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用前 (km)</label>
                            <input
                                type="number"
                                value={form.data.start_mileage}
                                disabled
                                className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用後 (km) <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.data.end_mileage}
                                onChange={(e) => form.setData('end_mileage', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用距離</label>
                            <div className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm font-bold text-gray-700 flex items-center">
                                {calculatedTotalMileage()} km
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">行先・訪問先</label>
                        <input
                            type="text"
                            value={form.data.destination}
                            disabled
                            className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">同乗者</label>
                        <input
                            type="text"
                            value={form.data.passengers}
                            disabled
                            className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">備考（編集可）</label>
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            rows="2"
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-3 border-t">
                        <button type="button" onClick={onClose} className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm">キャンセル</button>
                        <button type="submit" disabled={form.processing} className="bg-indigo-600 text-white px-4 py-2 rounded text-sm">運転後登録を完了する</button>
                    </div>
                </form>
            </div>
        </div>
    );
}