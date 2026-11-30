import React, { useState } from 'react';
import { useForm, Link } from '@inertiajs/react';
import UserTable from './Components/UserTable';
import UserModal from './Components/UserModal';
import UserImportModal from './Components/UserImportModal';

export default function UserIndex({ auth, users }) {
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm({
        name: '',
        email: '',
        employee_number: '',
        department: '',
        password: '',
        is_admin: false,
        license_type: '',
        license_number: '',
        license_expiry_date: '',
        insurance_company: '',
        insurance_policy_number: '',
        insurance_type: '',
        insurance_personal_liability: '',
        insurance_property_liability: '',
        insurance_expiry_date: '',
    });

    // インポート用のフォーム定義
    const importForm = useForm({
        file: null,
    });

    // 新規登録モーダルを開く
    const handleOpenCreateModal = () => {
        setEditingUser(null);
        reset();
        setData({
            name: '',
            email: '',
            employee_number: '',
            department: '',
            password: 'Passw0rd!',
            is_admin: false,
            license_type: '',
            license_number: '',
            license_expiry_date: '',
            insurance_company: '',
            insurance_policy_number: '',
            insurance_type: '',
            insurance_personal_liability: '無制限',
            insurance_property_liability: '無制限',
            insurance_expiry_date: '',
        });
        setShowModal(true);
    };

    // 編集モーダルを開く
    const handleOpenEditModal = (user) => {
        setEditingUser(user);
        setData({
            name: user.name || '',
            email: user.email || '',
            employee_number: user.employee_number || '',
            department: user.department || '',
            password: '',
            is_admin: user.is_admin || false,
            license_type: user.license_type || '',
            license_number: user.license_number || '',
            license_expiry_date: user.license_expiry_date ? user.license_expiry_date.substring(0, 10) : '',
            insurance_company: user.insurance_company || '',
            insurance_policy_number: user.insurance_policy_number || '',
            insurance_type: user.insurance_type || '',
            insurance_personal_liability: user.insurance_personal_liability || '',
            insurance_property_liability: user.insurance_property_liability || '',
            insurance_expiry_date: user.insurance_expiry_date ? user.insurance_expiry_date.substring(0, 10) : '',
        });
        setShowModal(true);
    };

    // フォーム送信（新規 or 更新）
    const submit = (e) => {
        e.preventDefault();
        if (editingUser) {
            put(`/car-management-system/users/${editingUser.id}`, {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        } else {
            post('/car-management-system/users', {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        }
    };

    // インポート送信
    const handleImportSubmit = (e) => {
        e.preventDefault();
        importForm.post('/car-management-system/users/import', {
            onSuccess: () => {
                setShowImportModal(false);
                importForm.reset();
                alert('インポートが完了しました。');
            },
        });
    };

    // エクスポート実行
    const handleExport = () => {
        window.location.href = '/car-management-system/users/export';
    };

    // 削除処理
    const handleDelete = (user) => {
        if (user.id === auth.user.id) {
            alert('自分自身のアカウントは削除できません。');
            return;
        }

        if (window.confirm(`本当に「${user.name}」さんを削除してもよろしいですか？`)) {
            destroy(`/car-management-system/users/${user.id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-7xl mx-auto">
                {/* ヘッダー・アクションボタン */}
                <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow">
                    <h1 className="text-xl font-bold text-gray-800">ユーザー管理</h1>
                    <div className="flex items-center gap-3 flex-wrap">
                        <Link
                            href="/car-management-system/dashboard"
                            className="bg-gray-500 text-white px-3 py-2 rounded hover:bg-gray-600 transition text-sm"
                        >
                            ダッシュボードへ戻る
                        </Link>
                        <button
                            onClick={handleExport}
                            className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition text-sm"
                        >
                            CSVエクスポート
                        </button>
                        <button
                            onClick={() => setShowImportModal(true)}
                            className="bg-yellow-600 text-white px-3 py-2 rounded hover:bg-yellow-700 transition text-sm"
                        >
                            CSVインポート
                        </button>
                        <button
                            onClick={handleOpenCreateModal}
                            className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 transition text-sm"
                        >
                            新規ユーザー登録
                        </button>
                    </div>
                </div>

                {/* ユーザー一覧テーブル */}
                <UserTable
                    users={users}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDelete}
                />

                {/* 登録・編集モーダル */}
                <UserModal
                    show={showModal}
                    editingUser={editingUser}
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={submit}
                    onClose={() => setShowModal(false)}
                />

                {/* インポートモーダル */}
                <UserImportModal
                    show={showImportModal}
                    importForm={importForm}
                    onSubmit={handleImportSubmit}
                    onClose={() => setShowImportModal(false)}
                />
            </div>
        </div>
    );
}