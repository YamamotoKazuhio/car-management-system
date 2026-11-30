import React, { useState, useRef } from 'react';
import { useForm, Link } from '@inertiajs/react';
import VehicleTable from './Components/VehicleTable';
import VehicleModal from './Components/VehicleModal';
import MaintenanceModal from './Components/MaintenanceModal';
import ImportModal from './Components/ImportModal';

export default function VehicleIndex({ auth, vehicles }) {
    const [showModal, setShowModal] = useState(false);
    const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [selectedVehicleForMaintenance, setSelectedVehicleForMaintenance] = useState(null);
    const [editingMaintenance, setEditingMaintenance] = useState(null);

    const fileInputRef = useRef(null);

    const vehicleForm = useForm({
        car_model: '',
        capacity: '', // 乗車定員を追加
        license_plate: '',
        vehicle_number: '',
        inspection_expiry_date: '',
        insurance_company: '',
        insurance_policy_number: '',
        insurance_expiry_date: '',
        status: 'available',
        notes: '',
    });

    const maintenanceForm = useForm({
        maintenance_date: '',
        type: '定期点検',
        cost: '',
        details: '',
    });

    const importForm = useForm({
        file: null,
    });

    const handleOpenCreate = () => {
        setEditingVehicle(null);
        vehicleForm.reset();
        setShowModal(true);
    };

    const handleOpenEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        vehicleForm.setData({
            car_model: vehicle.car_model,
            capacity: vehicle.capacity || '', // 編集時の乗車定員をセット
            license_plate: vehicle.license_plate,
            vehicle_number: vehicle.vehicle_number,
            inspection_expiry_date: vehicle.inspection_expiry_date ? vehicle.inspection_expiry_date.substring(0, 10) : '',
            insurance_company: vehicle.insurance_company || '',
            insurance_policy_number: vehicle.insurance_policy_number || '',
            insurance_expiry_date: vehicle.insurance_expiry_date ? vehicle.insurance_expiry_date.substring(0, 10) : '',
            status: vehicle.status,
            notes: vehicle.notes || '',
        });
        setShowModal(true);
    };

    const submitVehicle = (e) => {
        e.preventDefault();
        if (editingVehicle) {
            vehicleForm.put(`/car-management-system/vehicles/${editingVehicle.id}`, {
                onSuccess: () => { setShowModal(false); vehicleForm.reset(); },
            });
        } else {
            vehicleForm.post('/car-management-system/vehicles', {
                onSuccess: () => { setShowModal(false); vehicleForm.reset(); },
            });
        }
    };

    const handleDeleteVehicle = (vehicle) => {
        if (window.confirm(`「${vehicle.car_model} (${vehicle.vehicle_number})」を削除してもよろしいですか？`)) {
            vehicleForm.delete(`/car-management-system/vehicles/${vehicle.id}`);
        }
    };

    const handleOpenMaintenance = (vehicle) => {
        setSelectedVehicleForMaintenance(vehicle);
        setEditingMaintenance(null);
        maintenanceForm.reset();
        setShowMaintenanceModal(true);
    };

    const handleOpenEditMaintenance = (vehicle, maintenance) => {
        setSelectedVehicleForMaintenance(vehicle);
        setEditingMaintenance(maintenance);
        maintenanceForm.setData({
            maintenance_date: maintenance.maintenance_date ? maintenance.maintenance_date.substring(0, 10) : '',
            type: maintenance.type || '',
            cost: maintenance.cost || '',
            details: maintenance.details || '',
        });
        setShowMaintenanceModal(true);
    };

    const submitMaintenance = (e) => {
        e.preventDefault();
        if (editingMaintenance) {
            maintenanceForm.put(`/car-management-system/maintenances/${editingMaintenance.id}`, {
                onSuccess: () => {
                    setShowMaintenanceModal(false);
                    maintenanceForm.reset();
                    setEditingMaintenance(null);
                    alert('メンテナンス記録を更新しました。');
                },
            });
        } else {
            maintenanceForm.post(`/car-management-system/vehicles/${selectedVehicleForMaintenance.id}/maintenances`, {
                onSuccess: () => {
                    setShowMaintenanceModal(false);
                    maintenanceForm.reset();
                    alert('メンテナンス記録を登録しました。');
                },
            });
        }
    };

    const handleDeleteMaintenance = (maintenanceId) => {
        if (window.confirm('このメンテナンス記録を削除してもよろしいですか？')) {
            maintenanceForm.delete(`/car-management-system/maintenances/${maintenanceId}`, {
                onSuccess: () => {
                    alert('メンテナンス記録を削除しました。');
                },
            });
        }
    };

    const handleExport = () => {
        window.location.href = '/car-management-system/vehicles/export';
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/car-management-system/vehicles/import', {
            forceFormData: true,
            onSuccess: () => {
                setShowImportModal(false);
                importForm.reset();
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                alert('車両データのインポートが完了しました。');
            },
        });
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-7xl mx-auto">
                
                {/* ヘッダー・アクションボタン */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 bg-white p-4 rounded-lg shadow gap-4">
                    <h1 className="text-xl font-bold text-gray-800">車両管理・メンテナンス</h1>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={handleExport}
                            className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition text-sm"
                        >
                            CSVエクスポート
                        </button>
                        <button
                            onClick={() => { importForm.reset(); setShowImportModal(true); }}
                            className="bg-yellow-600 text-white px-3 py-2 rounded hover:bg-yellow-700 transition text-sm"
                        >
                            CSVインポート
                        </button>
                        <Link
                            href="/car-management-system/dashboard"
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition text-sm"
                        >
                            ダッシュボードへ戻る
                        </Link>
                        <button
                            onClick={handleOpenCreate}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
                        >
                            新規車両登録
                        </button>
                    </div>
                </div>

                {/* 車両一覧カードグリッド */}
                <VehicleTable
                    vehicles={vehicles}
                    onOpenMaintenance={handleOpenMaintenance}
                    onEditVehicle={handleOpenEdit}
                    onDeleteVehicle={handleDeleteVehicle}
                    onOpenEditMaintenance={handleOpenEditMaintenance}
                    onDeleteMaintenance={handleDeleteMaintenance}
                />

                {/* モーダル群 */}
                <VehicleModal
                    show={showModal}
                    onClose={() => setShowModal(false)}
                    form={vehicleForm}
                    editingVehicle={editingVehicle}
                    onSubmit={submitVehicle}
                />

                <MaintenanceModal
                    show={showMaintenanceModal}
                    onClose={() => setShowMaintenanceModal(false)}
                    form={maintenanceForm}
                    editingMaintenance={editingMaintenance}
                    selectedVehicle={selectedVehicleForMaintenance}
                    onSubmit={submitMaintenance}
                />

                <ImportModal
                    show={showImportModal}
                    onClose={() => setShowImportModal(false)}
                    form={importForm}
                    fileInputRef={fileInputRef}
                    onSubmit={submitImport}
                />

            </div>
        </div>
    );
}