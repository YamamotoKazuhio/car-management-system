import React, { useState } from 'react';

export default function PreDriveModal({ show, onClose, form, vehicles, onVehicleChange, onSubmit }) {
    if (!show) return null;

    // 車両絞り込み用の検索キーワード状態
    const [searchTerm, setSearchTerm] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(e, 'pre_drive', {
            onSuccess: () => { form.reset(); onClose(); }
        });
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 車両の検索・フィルタリング処理
    const filteredVehicles = vehicles.filter((v) => {
        const vehicleNo = v.vehicle_no || v.car_number || `CAR-${String(v.id).padStart(3, '0')}`;
        const searchLower = searchTerm.toLowerCase();
        return (
            v.car_model.toLowerCase().includes(searchLower) ||
            v.license_plate.toLowerCase().includes(searchLower) ||
            vehicleNo.toLowerCase().includes(searchLower)
        );
    });

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold text-gray-800 mb-4">運転前登録（乗務前点呼）</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* 視認性を大幅に改善した車両選択セクション */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="block text-sm font-semibold text-gray-700">
                                車両選択 <span className="text-red-500">*</span>
                            </label>
                            <span className="text-xs text-gray-500">
                                {vehicles.length} 台中 {filteredVehicles.length} 台表示
                            </span>
                        </div>
                        
                        {/* 多くの車両から素早く探すための簡易検索ボックス */}
                        {vehicles.length > 4 && (
                            <input
                                type="text"
                                placeholder="車種・ナンバー・車両Noで絞り込み..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none mb-1"
                            />
                        )}

                        {/* カード選択エリア */}
                        <div className="max-h-60 overflow-y-auto space-y-2.5 border border-gray-200 rounded-lg p-2 bg-gray-50/50">
                            {filteredVehicles.length === 0 ? (
                                <p className="text-center text-xs text-gray-400 py-4">該当する車両が見つかりません</p>
                            ) : (
                                filteredVehicles.map((v) => {
                                    const isSelected = Number(form.data.vehicle_id) === Number(v.id);
                                    
                                    const isExpired = v.inspection_expiry_date && new Date(v.inspection_expiry_date) < today;
                                    const vehicleNo = v.vehicle_no || v.car_number || `CAR-${String(v.id).padStart(3, '0')}`;

                                    return (
                                        <div
                                            key={v.id}
                                            onClick={() => {
                                                if (isExpired) {
                                                    alert('【エラー】この車両は車検満了日を過ぎている（無車検）ため選択できません。');
                                                    return;
                                                }
                                                onVehicleChange(v.id);
                                            }}
                                            className={`p-3 rounded-lg border-2 transition-all cursor-pointer relative ${
                                                isSelected 
                                                    ? 'bg-blue-50/80 border-blue-600 shadow-sm ring-1 ring-blue-500' 
                                                    : isExpired 
                                                        ? 'bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed' 
                                                        : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start">
                                                {/* 車両情報の詳細 */}
                                                <div className="space-y-1.5 flex-1 pr-2">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-[11px] font-mono bg-gray-800 text-white px-2 py-0.5 rounded font-bold shadow-sm">
                                                            {vehicleNo}
                                                        </span>
                                                        <span className="font-bold text-gray-900 text-sm">
                                                            {v.car_model}
                                                        </span>
                                                        {isExpired && (
                                                            <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-bold">
                                                                無車検（選択不可）
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="flex items-center gap-3 text-xs text-gray-600 flex-wrap">
                                                        <span className="bg-white border border-gray-300 text-gray-800 px-2 py-0.5 rounded font-mono font-medium text-[11px]">
                                                            🚘 {v.license_plate}
                                                        </span>
                                                        {v.capacity && (
                                                            <span className="text-gray-500">
                                                                👥 定員: <strong className="text-gray-700">{v.capacity}名</strong>
                                                            </span>
                                                        )}
                                                        <span className={`text-[11px] ${isExpired ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                                                            📅 車検: {v.inspection_expiry_date || '未設定'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* 右側の選択チェックインジケーター */}
                                                <div className="flex items-center justify-center pt-1">
                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                                                        isSelected 
                                                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                                                            : 'border-gray-300 bg-white'
                                                    }`}>
                                                        {isSelected && (
                                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                                                                <path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/>
                                                            </svg>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* 利用者部署名・利用者名 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者部署名</label>
                            <input
                                type="text"
                                value={form.data.department}
                                onChange={(e) => form.setData('department', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">利用者名</label>
                            <input
                                type="text"
                                value={form.data.user_name}
                                onChange={(e) => form.setData('user_name', e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    {/* 利用日 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">利用日</label>
                        <input
                            type="date"
                            value={form.data.date}
                            onChange={(e) => form.setData('date', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                        />
                    </div>

                    {/* 行先・訪問先 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">行先・訪問先</label>
                        <input
                            type="text"
                            value={form.data.destination}
                            onChange={(e) => form.setData('destination', e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                        />
                    </div>

                    {/* 健康状態チェックセクション */}
                    <div className="bg-gray-50 p-4 rounded-lg border space-y-3">
                        <h4 className="text-sm font-bold text-gray-800">健康状態・アルコールチェック</h4>
                        <div>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.alcohol_check || false}
                                    onChange={(e) => form.setData('alcohol_check', e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 h-4 w-4"
                                    required
                                />
                                <span className="text-sm text-gray-700">アルコールチェック実施済み (0.00mg/L) <span className="text-red-500">*</span></span>
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">体温 (℃) <span className="text-red-500">*</span></label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="35.0"
                                    max="37.4"
                                    value={form.data.body_temperature || ''}
                                    onChange={(e) => form.setData('body_temperature', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                                    placeholder="36.5"
                                    required
                                />
                                <span className="text-xs text-gray-500">※35.0℃〜37.4℃</span>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">直近の睡眠時間 (h) <span className="text-red-500">*</span></label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="6.0"
                                    max="24.0"
                                    value={form.data.sleep_hours || ''}
                                    onChange={(e) => form.setData('sleep_hours', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                                    placeholder="7.0"
                                    required
                                />
                                <span className="text-xs text-gray-500">※6時間以上</span>
                            </div>
                        </div>
                    </div>

                    {/* 備考 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">備考</label>
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            rows="2"
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                        ></textarea>
                    </div>

                    {/* モーダル下部のアクションボタン */}
                    <div className="flex justify-end gap-3 mt-6 pt-3 border-t">
                        <button type="button" onClick={onClose} className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400 transition">キャンセル</button>
                        <button type="submit" disabled={form.processing} className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 transition">運転前登録を行う</button>
                    </div>
                </form>
            </div>
        </div>
    );
}