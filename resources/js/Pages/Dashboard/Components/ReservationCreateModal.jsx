import React from 'react';

export default function ReservationCreateModal({
    show,
    onClose,
    onSubmit,
    form,
    vehicles
}) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
                <h3 className="text-lg font-bold text-gray-800 mb-4">社用車の新規予約</h3>
                
                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">車両選択</label>
                        <select
                            value={form.data.vehicle_id}
                            onChange={(e) => form.setData('vehicle_id', e.target.value)}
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用開始日時</label>
                        <input
                            type="datetime-local"
                            value={form.data.start_time}
                            onChange={(e) => form.setData('start_time', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {form.errors.start_time && <p className="text-red-500 text-xs mt-1">{form.errors.start_time}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用終了日時</label>
                        <input
                            type="datetime-local"
                            value={form.data.end_time}
                            onChange={(e) => form.setData('end_time', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {form.errors.end_time && <p className="text-red-500 text-xs mt-1">{form.errors.end_time}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用目的</label>
                        <input
                            type="text"
                            value={form.data.purpose}
                            onChange={(e) => form.setData('purpose', e.target.value)}
                            placeholder="例：〇〇社への訪問、資材運搬など"
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {form.errors.purpose && <p className="text-red-500 text-xs mt-1">{form.errors.purpose}</p>}
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400 transition"
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            予約を確定する
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}