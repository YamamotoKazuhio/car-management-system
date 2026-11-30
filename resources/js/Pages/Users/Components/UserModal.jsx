import React from 'react';

export default function UserModal({ show, editingUser, data, setData, errors, processing, onSubmit, onClose }) {
    if (!show) return null;

    // 選択肢の定義（二種・二輪を除く国内の四輪免許）
    const licenseOptions = [
        '普通自動車第一種運転免許（AT限定）',
        '普通自動車第一種運転免許',
        '準中型自動車第一種運転免許（5t限定）',
        '準中型自動車第一種運転免許',
        '中型自動車第一種運転免許（8t限定）',
        '中型自動車第一種運転免許',
        '大型自動車第一種運転免許',
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl">
                <h2 className="text-lg font-bold mb-4 border-b pb-2">
                    {editingUser ? 'ユーザー情報編集' : '新規ユーザー登録'}
                </h2>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">氏名</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                required
                            />
                            {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">社員番号</label>
                            <input
                                type="text"
                                value={data.employee_number}
                                onChange={(e) => setData('employee_number', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                required
                            />
                            {errors.employee_number && <div className="text-red-500 text-xs mt-1">{errors.employee_number}</div>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">部署</label>
                            <input
                                type="text"
                                value={data.department}
                                onChange={(e) => setData('department', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                            />
                            {errors.department && <div className="text-red-500 text-xs mt-1">{errors.department}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">メールアドレス</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                                required
                            />
                            {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            パスワード {editingUser && <span className="text-gray-400 text-xs">（変更する場合のみ入力）</span>}
                        </label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder={editingUser ? '変更しない場合は空欄' : ''}
                            className="w-full border rounded p-2 text-sm"
                        />
                        {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                    </div>

                    {/* 免許情報セクション */}
                    <div className="border-t pt-3">
                        <h3 className="text-md font-semibold text-gray-800 mb-2">免許情報</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700">免許種類</label>
                                <select
                                    value={data.license_type}
                                    onChange={(e) => setData('license_type', e.target.value)}
                                    className="w-full border rounded p-2 text-sm bg-white"
                                >
                                    <option value="">選択してください</option>
                                    {licenseOptions.map((option, index) => (
                                        <option key={index} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                                {errors.license_type && <div className="text-red-500 text-xs mt-1">{errors.license_type}</div>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">免許番号</label>
                                <input
                                    type="text"
                                    value={data.license_number}
                                    onChange={(e) => setData('license_number', e.target.value)}
                                    placeholder="例: 123456789002"
                                    className="w-full border rounded p-2 text-sm"
                                />
                                {errors.license_number && <div className="text-red-500 text-xs mt-1">{errors.license_number}</div>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">免許有効期限</label>
                                <input
                                    type="date"
                                    value={data.license_expiry_date}
                                    onChange={(e) => setData('license_expiry_date', e.target.value)}
                                    className="w-full border rounded p-2 text-sm"
                                />
                                {errors.license_expiry_date && <div className="text-red-500 text-xs mt-1">{errors.license_expiry_date}</div>}
                            </div>
                        </div>
                    </div>

                    {/* 保険情報セクション */}
                    <div className="border-t pt-3">
                        <h3 className="text-md font-semibold text-gray-800 mb-2">保険情報</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2">
                            <div>
                                <label className="block text-xs font-medium text-gray-700">保険会社</label>
                                <input
                                    type="text"
                                    value={data.insurance_company}
                                    onChange={(e) => setData('insurance_company', e.target.value)}
                                    placeholder="例: 損保ジャパン"
                                    className="w-full border rounded p-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">証券番号</label>
                                <input
                                    type="text"
                                    value={data.insurance_policy_number}
                                    onChange={(e) => setData('insurance_policy_number', e.target.value)}
                                    placeholder="例: POL-TST-002"
                                    className="w-full border rounded p-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">保険種類</label>
                                <input
                                    type="text"
                                    value={data.insurance_type}
                                    onChange={(e) => setData('insurance_type', e.target.value)}
                                    placeholder="例: 任意保険"
                                    className="w-full border rounded p-2 text-sm"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
                            <div>
                                <label className="block text-xs font-medium text-gray-700">対人賠償</label>
                                <input
                                    type="text"
                                    value={data.insurance_personal_liability}
                                    onChange={(e) => setData('insurance_personal_liability', e.target.value)}
                                    placeholder="例: 無制限"
                                    className="w-full border rounded p-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">対物賠償</label>
                                <input
                                    type="text"
                                    value={data.insurance_property_liability}
                                    onChange={(e) => setData('insurance_property_liability', e.target.value)}
                                    placeholder="例: 無制限"
                                    className="w-full border rounded p-2 text-sm"
                                />
                            </div>
                        </div>
                        {/* 保険契約期限日の追加 */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700">保険契約期限日</label>
                            <input
                                type="date"
                                value={data.insurance_expiry_date}
                                onChange={(e) => setData('insurance_expiry_date', e.target.value)}
                                className="w-full border rounded p-2 text-sm"
                            />
                            {errors.insurance_expiry_date && <div className="text-red-500 text-xs mt-1">{errors.insurance_expiry_date}</div>}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t">
                        <input
                            type="checkbox"
                            id="is_admin"
                            checked={data.is_admin}
                            onChange={(e) => setData('is_admin', e.target.checked)}
                        />
                        <label htmlFor="is_admin" className="text-sm font-medium text-gray-700">管理者に設定する</label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                        >
                            {editingUser ? '更新' : '登録'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}