import React, { useState, useEffect } from 'react';
import { Link, useForm, router } from '@inertiajs/react';
import OperationRecordTable from './Components/OperationRecordTable';
import ReservationModal from './Components/ReservationModal';
import PreDriveModal from './Components/PreDriveModal';
import PostDriveModal from './Components/PostDriveModal';

export default function OperationRecordIndex({ auth, vehicles, records }) {
    // 3つの専用モーダルの表示状態を管理
    const [showReservationModal, setShowReservationModal] = useState(false);
    const [showPreDriveModal, setShowPreDriveModal] = useState(false);
    const [showPostDriveModal, setShowPostDriveModal] = useState(false);
    
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [licenseWarning, setLicenseWarning] = useState(null); // 免許証の1か月未満警告メッセージ用

    const form = useForm({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        vehicle_name_display: vehicles.length > 0 ? `${vehicles[0].car_model} (${vehicles[0].license_plate})` : '',
        department: auth.user.department || '',
        user_name: auth.user.name || '',
        date: new Date().toISOString().split('T')[0],
        start_mileage: '',
        end_mileage: '',
        destination: '',
        passengers: '',
        notes: '',
        status: 'reserved',
        alcohol_check: false,
        body_temperature: '',
        sleep_hours: '',
    });

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        
        if (params.get('action') === 'create') {
            // 免許証および保険の期限チェックを実行
            const validationCheck = validateUserExpiries();
            if (validationCheck.status === 'expired') {
                alert(validationCheck.message);
                return;
            }

            if (validationCheck.status === 'warning') {
                setLicenseWarning(validationCheck.message);
            } else {
                setLicenseWarning(null);
            }

            const initialVehicleId = vehicles.length > 0 ? vehicles[0].id : '';
            const targetVeh = vehicles.find(v => Number(v.id) === Number(initialVehicleId));
            
            // URLパラメータにdateがあればそれを優先し、なければ今日の日付を使用
            const dateParam = params.get('date');
            const targetDate = dateParam || new Date().toISOString().split('T')[0];
            
            form.setData({
                vehicle_id: initialVehicleId,
                vehicle_name_display: targetVeh ? `${targetVeh.car_model} (${targetVeh.license_plate})` : '',
                department: auth.user.department || '',
                user_name: auth.user.name || '',
                date: targetDate,
                start_mileage: getLatestEndMileage(initialVehicleId),
                end_mileage: '',
                destination: '',
                passengers: '',
                notes: validationCheck.status === 'warning' ? '【警告】免許または保険の更新期限が近づいています。' : '',
                status: 'reserved',
                alcohol_check: false,
                body_temperature: '',
                sleep_hours: '',
            });
            setShowReservationModal(true);
        }

        const editId = params.get('edit');
        if (editId) {
            const recordToEdit = records.find((r) => Number(r.id) === Number(editId));
            if (recordToEdit) {
                handleOpenEditModal(recordToEdit);
            }
        }
    }, [vehicles, records]);

    // 免許証および保険契約の有効期限チェック統合関数
    const validateUserExpiries = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. 免許証の有効期限チェック
        const licenseExpiry = auth.user?.license_expiry_date;
        if (licenseExpiry) {
            const expiry = new Date(licenseExpiry);
            expiry.setHours(0, 0, 0, 0);

            const oneMonthLater = new Date(today);
            oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);

            if (expiry < today) {
                return { 
                    status: 'expired', 
                    message: '【エラー】運転免許証の有効期限が切れているため、社有車を予約・登録できません。' 
                };
            } else if (expiry <= oneMonthLater) {
                return { 
                    status: 'warning', 
                    message: `【注意】運転免許証の有効期限が1か月未満です（期限: ${licenseExpiry}）。速やかに更新手続きを行ってください。` 
                };
            }
        }

        // 2. 保険契約期限日のチェック
        const insuranceExpiry = auth.user?.insurance_expiry_date;
        if (insuranceExpiry) {
            const insExpiry = new Date(insuranceExpiry);
            insExpiry.setHours(0, 0, 0, 0);

            const diffTime = insExpiry - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 0 || insExpiry < today) {
                return {
                    status: 'expired',
                    message: '【エラー】保険契約期限が切れているため、社有車を予約・登録できません。'
                };
            } else if (diffDays < 30) {
                return {
                    status: 'expired',
                    message: `【エラー】保険契約期限まで30日未満です（期限: ${insuranceExpiry}）。更新手続きを完了させてください。`
                };
            } else if (diffDays < 60) {
                return {
                    status: 'warning',
                    message: `【注意】保険契約期限まで60日未満です（期限: ${insuranceExpiry}）。早めの更新手続きをご検討ください。`
                };
            }
        }

        return { status: 'ok' };
    };

    const getLatestEndMileage = (vehicleId) => {
        const vehicleRecords = records.filter(
            (r) => Number(r.vehicle_id) === Number(vehicleId) && r.end_mileage !== null
        );
        if (vehicleRecords.length > 0) {
            return vehicleRecords[0].end_mileage;
        }
        return 0;
    };

    const handleVehicleChange = (vehicleId) => {
        form.setData('vehicle_id', vehicleId);
        const selectedVeh = vehicles.find(v => Number(v.id) === Number(vehicleId));
        if (selectedVeh) {
            form.setData('vehicle_name_display', `${selectedVeh.car_model} (${selectedVeh.license_plate})`);
        }
        const autoStartMileage = getLatestEndMileage(vehicleId);
        form.setData('start_mileage', autoStartMileage);
    };

    const calculatedTotalMileage = () => {
        const start = parseFloat(form.data.start_mileage);
        const end = parseFloat(form.data.end_mileage);
        if (!isNaN(start) && !isNaN(end) && end >= start) {
            return (end - start).toFixed(1);
        }
        return '0.0';
    };

    // 新規登録用（POST）
    const handleStore = (e, submitStatus, options = {}) => {
        e.preventDefault();
        
        form.transform((data) => ({
            ...data,
            status: submitStatus,
        }));

        form.post('/car-management-system/operation-records', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setShowReservationModal(false);
                setShowPreDriveModal(false);
                setShowPostDriveModal(false);
                if (options.onSuccess) {
                    options.onSuccess();
                }
            },
            onError: (errors) => {
                console.error('Validation Errors:', errors);
                if (options.onError) {
                    options.onError(errors);
                }
            },
            ...options,
        });
    };

    // 既存レコードの編集モーダルを開く
    const handleOpenEditModal = (record) => {
        setSelectedRecord(record);
        form.clearErrors();
        setLicenseWarning(null);
        const targetVeh = vehicles.find(v => Number(v.id) === Number(record.vehicle_id));
        form.setData({
            vehicle_id: record.vehicle_id,
            vehicle_name_display: targetVeh ? `${targetVeh.car_model} (${targetVeh.license_plate})` : '',
            department: record.department || '',
            user_name: record.user_name || '',
            date: record.date || '',
            start_mileage: record.start_mileage ?? '',
            end_mileage: record.end_mileage ?? '',
            destination: record.destination || '',
            passengers: record.passengers || '',
            notes: record.notes || '',
            status: record.status || 'reserved',
            alcohol_check: record.alcohol_check ?? false,
            body_temperature: record.body_temperature ?? '',
            sleep_hours: record.sleep_hours ?? '',
        });

        if (record.status === 'reserved') {
            setShowReservationModal(true);
        } else if (record.status === 'pre_drive') {
            setShowPreDriveModal(true);
        } else {
            setShowPostDriveModal(true);
        }
    };

    // 一覧のボタンから各専用モーダルを開く処理
    const handleOpenProceedModal = (record, targetStatus) => {
        setSelectedRecord(record);
        form.clearErrors();
        setLicenseWarning(null);
        const targetVeh = vehicles.find(v => Number(v.id) === Number(record.vehicle_id));
        form.setData({
            vehicle_id: record.vehicle_id,
            vehicle_name_display: targetVeh ? `${targetVeh.car_model} (${targetVeh.license_plate})` : '',
            department: record.department || '',
            user_name: record.user_name || '',
            date: record.date || '',
            start_mileage: record.start_mileage ?? getLatestEndMileage(record.vehicle_id),
            end_mileage: record.end_mileage ?? '',
            destination: record.destination || '',
            passengers: record.passengers || '',
            notes: record.notes || '',
            status: targetStatus,
            alcohol_check: record.alcohol_check ?? false,
            body_temperature: record.body_temperature ?? '',
            sleep_hours: record.sleep_hours ?? '',
        });

        if (targetStatus === 'pre_drive') {
            setShowPreDriveModal(true);
        } else if (targetStatus === 'registered' || targetStatus === 'completed') {
            setShowPostDriveModal(true);
        }
    };

    // 既存レコードの更新用（PUT）
    const handleUpdate = (e, submitStatus) => {
        e.preventDefault();
        form.setData('status', submitStatus);

        form.put(`/car-management-system/operation-records/${selectedRecord.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowReservationModal(false);
                setShowPreDriveModal(false);
                setShowPostDriveModal(false);
                setSelectedRecord(null);
            },
        });
    };

    const handleDelete = (recordId) => {
        if (confirm('本当にこの運行記録を削除しますか？')) {
            router.delete(`/car-management-system/operation-records/${recordId}`, {
                preserveScroll: true,
            });
        }
    };

    // 新規登録の初期化ヘルパー
    const openNewModal = (type) => {
        const validationCheck = validateUserExpiries();
        
        if (validationCheck.status === 'expired') {
            alert(validationCheck.message);
            return;
        }

        if (validationCheck.status === 'warning') {
            setLicenseWarning(validationCheck.message);
        } else {
            setLicenseWarning(null);
        }

        const initialVehicleId = vehicles.length > 0 ? vehicles[0].id : '';
        const targetVeh = vehicles.find(v => Number(v.id) === Number(initialVehicleId));
        
        form.setData({
            vehicle_id: initialVehicleId,
            vehicle_name_display: targetVeh ? `${targetVeh.car_model} (${targetVeh.license_plate})` : '',
            department: auth.user.department || '',
            user_name: auth.user.name || '',
            date: new Date().toISOString().split('T')[0],
            start_mileage: getLatestEndMileage(initialVehicleId),
            end_mileage: '',
            destination: '',
            passengers: '',
            notes: validationCheck.status === 'warning' ? '【警告】更新期限が近づいている項目があります。' : '',
            status: type,
            alcohol_check: false,
            body_temperature: '',
            sleep_hours: '',
        });

        if (type === 'reserved') setShowReservationModal(true);
        if (type === 'pre_drive') setShowPreDriveModal(true);
        if (type === 'registered') setShowPostDriveModal(true);
    };

    // アクセス元に応じた社有車予約モーダルのキャンセル処理
    const handleCancelReservation = () => {
        setShowReservationModal(false);
        const params = new URLSearchParams(window.location.search);
        
        // 新規作成（action=create）として開かれた場合は、カレンダーまたはダッシュボードからとみなし常にダッシュボードへ戻る
        if (params.get('action') === 'create') {
            router.visit('/car-management-system/dashboard');
        } else {
            // 一覧画面の「社有車予約」ボタン等から開いた場合は一覧に留まる
            router.visit('/car-management-system/operation-records', { preserveState: true, replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* ヘッダー */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow gap-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/car-management-system/dashboard"
                            className="bg-gray-200 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-300 transition text-sm font-medium"
                        >
                            ← ダッシュボードへ戻る
                        </Link>
                        <h1 className="text-xl font-bold text-gray-800">運行記録管理</h1>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href="/car-management-system/operation-records/export"
                            className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition text-sm font-medium"
                        >
                            CSVエクスポート
                        </a>

                        {/* 登録ボタン */}
                        <button
                            onClick={() => openNewModal('reserved')}
                            className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 transition text-sm font-medium"
                        >
                            社有車予約
                        </button>
                    </div>
                </div>

                {/* 期限有効期限の警告バナー */}
                {licenseWarning && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded shadow-sm">
                        <div className="flex">
                            <div className="ml-3">
                                <p className="text-sm text-yellow-700 font-medium">{licenseWarning}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 一覧表示テーブル */}
                <OperationRecordTable
                    records={records}
                    auth={auth}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDelete}
                    onProceed={handleOpenProceedModal}
                />

                {/* 社有車予約モーダル */}
                <ReservationModal
                    show={showReservationModal}
                    onClose={handleCancelReservation}
                    form={form}
                    vehicles={vehicles}
                    onVehicleChange={handleVehicleChange}
                    onSubmit={selectedRecord ? (e) => handleUpdate(e, 'reserved') : handleStore}
                    licenseWarning={licenseWarning}
                />

                {/* 運転前登録モーダル */}
                <PreDriveModal
                    show={showPreDriveModal}
                    onClose={() => setShowPreDriveModal(false)}
                    form={form}
                    vehicles={vehicles}
                    onVehicleChange={handleVehicleChange}
                    onSubmit={selectedRecord ? (e) => handleUpdate(e, 'pre_drive') : (e) => handleStore(e, 'pre_drive')}
                />

                {/* 運転後登録モーダル */}
                <PostDriveModal
                    show={showPostDriveModal}
                    onClose={() => setShowPostDriveModal(false)}
                    form={form}
                    calculatedTotalMileage={calculatedTotalMileage}
                    onSubmit={selectedRecord ? (e) => handleUpdate(e, 'completed') : (e) => handleStore(e, 'registered')}
                />

            </div>
        </div>
    );
}