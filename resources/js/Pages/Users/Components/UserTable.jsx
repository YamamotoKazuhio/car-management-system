import React from 'react';

export default function UserTable({ users, onEdit, onDelete }) {
    // 日付文字列を YYYY-MM-DD 形式にフォーマットするヘルパー関数
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        // 'T' で分割して日付部分のみを取得（例: "2026-12-18T00:00:00.000000Z" -> "2026-12-18"）
        return dateString.split('T')[0];
    };

    return (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">社員番号</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">氏名</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">部署</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">メールアドレス</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">免許種類</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保険契約期限日</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">権限</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.employee_number}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.department || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.license_type || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                {user.insurance_expiry_date ? (
                                    <span className="text-gray-900">{formatDate(user.insurance_expiry_date)}</span>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                {user.is_admin ? (
                                    <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded font-bold">管理者</span>
                                ) : (
                                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">一般</span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                    onClick={() => onEdit(user)}
                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                >
                                    編集
                                </button>
                                <button
                                    onClick={() => onDelete(user)}
                                    className="text-red-600 hover:text-red-900"
                                >
                                    削除
                                </button>
                            </td>
                        </tr>
                    ))}
                    {users.length === 0 && (
                        <tr>
                            <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500">
                                ユーザーデータがありません。
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}