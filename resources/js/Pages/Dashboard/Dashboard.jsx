import React, { useState } from 'react';
import { router, Link, useForm } from '@inertiajs/react';
import CalendarSection from './Components/CalendarSection';
import ReservationList from './Components/ReservationList';

export default function Dashboard({ auth, vehicles, reservations, calendarStatus, currentYear, currentMonth }) {
    // ログアウト処理：CORSエラーを防ぎつつ履歴を親ポータルで置換して安全にログアウト
    const handleLogout = (e) => {
        e.preventDefault();
        if (confirm('ログアウトしますか？')) {
            const tokenMeta = document.querySelector('meta[name="csrf-token"]');
            const csrfToken = tokenMeta ? tokenMeta.getAttribute('content') : '';

            // 1. ブラウザの履歴スタック内の現在地を親ポータルURLで置換（戻るボタン対策）
            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, '', 'http://18.182.179.224/');
            }

            // 2. 非同期でサーバー側のセッションを確実に破棄
            fetch('/car-management-system/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
            }).finally(() => {
                // 3. 強制的に親ポータルのトップへフルリロード移動する
                window.location.href = 'http://18.182.179.224/';
            });
        }
    };

    // 予約用フォーム（詳細・編集モーダルでも共有）
    const reservationForm = useForm({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        start_time: '',
        end_time: '',
        purpose: '',
    });

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);

    // 月切り替え処理（サブディレクトリ配下の /car-management-system/dashboard を指定）
    const changeMonth = (offset) => {
        let newMonth = currentMonth + offset;
        let newYear = currentYear;
        if (newMonth > 12) {
            newMonth = 1;
            newYear++;
        } else if (newMonth < 1) {
            newMonth = 12;
            newYear--;
        }
        router.get('/car-management-system/dashboard', { year: newYear, month: newMonth }, { preserveState: true });
    };

    // カレンダーの日付セルをクリックしたとき、from=dashboard を付与して遷移
    const handleOpenCreateModalWithDate = (dateStr) => {
        router.visit(`/car-management-system/operation-records?action=create&date=${dateStr}&from=dashboard`);
    };

    // 一覧の「確認」ボタンから呼ばれるハンドラ（種別に応じて振り分け）
    const handleOpenDetailModal = (res) => {
        if (res.record_type === 'operation_record') {
            router.visit(`/car-management-system/operation-records/${res.id}/edit`);
            return;
        }

        reservationForm.clearErrors();
        setSelectedReservation(res);
        const formatDateTime = (dt) => dt ? dt.replace(' ', 'T').substring(0, 16) : '';

        reservationForm.setData({
            vehicle_id: res.vehicle_id,
            start_time: formatDateTime(res.start_time),
            end_time: formatDateTime(res.end_time),
            purpose: res.purpose || res.notes || '',
        });
        setShowDetailModal(true);
    };

    // 予約更新の送信処理
    const handleUpdateReservation = (e) => {
        e.preventDefault();
        if (!selectedReservation) return;

        reservationForm.put(`/car-management-system/reservations/${selectedReservation.id}`, {
            onSuccess: () => {
                setShowDetailModal(false);
            },
        });
    };

    // 予約削除の処理
    const handleDeleteReservation = () => {
        if (!selectedReservation) return;
        if (confirm('この予約を削除してもよろしいですか？')) {
            router.delete(`/car-management-system/reservations/${selectedReservation.id}`, {
                onSuccess: () => {
                    setShowDetailModal(false);
                },
            });
        }
    };

    // カレンダーの日付セル生成ロジック
    const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const calendarDays = [];

    // 今日の日付（時刻を切り捨てて比較用にする）
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < firstDayOfMonth; i++) {
        calendarDays.push(<div key={`empty-${i}`} className="h-28 bg-gray-50 border border-gray-200"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const info = calendarStatus && calendarStatus[dateStr] ? calendarStatus[dateStr] : { status: 'available', count: 0, is_saturday: false, is_sunday: false, is_holiday: false };

        let badgeColor = 'bg-green-100 text-green-800 border-green-300';
        let label = '空きあり';

        const isFull = info.status === 'full';

        // 過去日の判定
        const cellDate = new Date(currentYear, currentMonth - 1, day);
        cellDate.setHours(0, 0, 0, 0);
        const isPastDate = cellDate < today;

        if (isFull) {
            badgeColor = 'bg-red-100 text-red-800 border-red-300';
            label = '空き無し';
        } else if (info.status === 'scarce') {
            badgeColor = 'bg-yellow-100 text-yellow-800 border-yellow-300';
            label = '極わずか';
        }

        // スタイルとクリック無効化の決定
        let bgClass = 'bg-white';
        let dayColorClass = 'text-gray-700 group-hover:text-blue-600';
        let tooltipText = 'クリックしてこの日の新規予約を作成';

        if (isPastDate) {
            bgClass = 'bg-gray-100 opacity-60 cursor-not-allowed';
            dayColorClass = 'text-gray-400';
            tooltipText = '過去日のため予約できません';
        } else if (isFull) {
            bgClass = 'bg-gray-100 opacity-75 cursor-not-allowed';
            dayColorClass = 'text-gray-400';
            tooltipText = 'この日は空きがないため予約できません';
        } else if (info.is_sunday || info.is_holiday) {
            bgClass = 'bg-red-50 hover:bg-red-100 cursor-pointer';
            dayColorClass = 'text-red-600 font-bold';
        } else if (info.is_saturday) {
            bgClass = 'bg-blue-50 hover:bg-blue-100 cursor-pointer';
            dayColorClass = 'text-blue-600 font-bold';
        } else {
            bgClass = 'bg-white cursor-pointer hover:bg-blue-50';
        }

        calendarDays.push(
            <div
                key={dateStr}
                onClick={() => !isFull && !isPastDate && handleOpenCreateModalWithDate(dateStr)}
                className={`h-28 border border-gray-200 p-2 flex flex-col justify-between overflow-hidden transition ${bgClass}`}
                title={tooltipText}
            >
                <div className="flex justify-between items-center">
                    <span className={`text-sm font-bold ${dayColorClass}`}>
                        {day} {info.is_holiday && <span className="text-xs text-red-500 font-normal ml-1">（祝）</span>}
                    </span>
                    <span className="text-xs text-gray-400">{info.count}件予約</span>
                </div>
                <div className={`mt-2 text-center text-xs font-semibold py-1 px-1 rounded border ${badgeColor}`}>
                    {label}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* ヘッダー部分 */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow gap-4">
                    <h1 className="text-xl font-bold text-gray-800">社用車管理ダッシュボード</h1>
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-gray-600 text-sm">
                            ようこそ、{auth.user.name} さん ({auth.user.department || '所属なし'})
                        </span>

                        {/* ポータルに戻るボタン */}
                        <a
                            href="http://18.182.179.224/dashboard"
                            className="bg-gray-600 text-white px-3 py-2 rounded hover:bg-gray-700 transition text-sm font-medium inline-block"
                        >
                            ポータルに戻る
                        </a>

                        <Link href="/car-management-system/manual" className="text-blue-600 hover:underline text-sm">
                            利用マニュアル
                        </Link>
                        
                        {/* 新規予約ボタン */}
                        <Link
                            href="/car-management-system/operation-records?action=create&from=dashboard"
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm font-medium inline-block"
                        >
                            新規予約する
                        </Link>
                        
                        <Link
                            href="/car-management-system/operation-records"
                            className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 transition text-sm font-medium"
                        >
                            運行記録一覧
                        </Link>

                        {Boolean(auth.user.is_admin) && (
                            <Link
                                href="/car-management-system/vehicles"
                                className="bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700 transition text-sm font-medium"
                            >
                                車両管理
                            </Link>
                        )}

                        {Boolean(auth.user.is_admin) && (
                            <Link
                                href="/car-management-system/users"
                                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition text-sm font-medium"
                            >
                                ユーザー管理
                            </Link>
                        )}
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm font-medium cursor-pointer"
                        >
                            ログアウト
                        </button>
                    </div>
                </div>

                {/* カレンダーセクション */}
                <CalendarSection
                    currentYear={currentYear}
                    currentMonth={currentMonth}
                    changeMonth={changeMonth}
                    calendarDays={calendarDays}
                />

                {/* 運行記録・予約一覧セクション */}
                <div className="grid grid-cols-1 gap-6">
                    <ReservationList
                        reservations={reservations}
                        auth={auth}
                        onOpenDetailModal={handleOpenDetailModal}
                    />
                </div>
            </div>

            {/* 運行記録・予約の詳細・編集モーダル（社有車予約用） */}
            {showDetailModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h3 className="text-lg font-bold text-gray-800">社有車予約の詳細確認</h3>
                            <button
                                type="button"
                                onClick={() => setShowDetailModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <form onSubmit={handleUpdateReservation} className="space-y-4">
                            {selectedReservation && selectedReservation.user && (
                                <div className="bg-gray-50 p-3 rounded text-xs text-gray-600 space-y-1">
                                    <p><span className="font-semibold">登録ID:</span> {selectedReservation.id}</p>
                                    <p><span className="font-semibold">予約者名:</span> {selectedReservation.user.name} （{selectedReservation.user.department || '所属なし'}）</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">車両選択</label>
                                <select
                                    value={reservationForm.data.vehicle_id}
                                    onChange={(e) => reservationForm.setData('vehicle_id', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    {vehicles.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.car_model} ({v.license_plate})
                                        </option>
                                    ))}
                                </select>
                                {reservationForm.errors.vehicle_id && (
                                    <p className="text-red-500 text-xs mt-1">{reservationForm.errors.vehicle_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">利用開始日時</label>
                                <input
                                    type="datetime-local"
                                    value={reservationForm.data.start_time}
                                    onChange={(e) => reservationForm.setData('start_time', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                                {reservationForm.errors.start_time && (
                                    <p className="text-red-500 text-xs mt-1">{reservationForm.errors.start_time}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">利用終了日時</label>
                                <input
                                    type="datetime-local"
                                    value={reservationForm.data.end_time}
                                    onChange={(e) => reservationForm.setData('end_time', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                                {reservationForm.errors.end_time && (
                                    <p className="text-red-500 text-xs mt-1">{reservationForm.errors.end_time}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">利用目的</label>
                                <input
                                    type="text"
                                    value={reservationForm.data.purpose}
                                    onChange={(e) => reservationForm.setData('purpose', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                                {reservationForm.errors.purpose && (
                                    <p className="text-red-500 text-xs mt-1">{reservationForm.errors.purpose}</p>
                                )}
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t mt-6">
                                <button
                                    type="button"
                                    onClick={handleDeleteReservation}
                                    className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600 transition"
                                >
                                    この記録を削除
                                </button>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowDetailModal(false)}
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400 transition"
                                    >
                                        閉じる
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={reservationForm.processing}
                                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition disabled:opacity-50"
                                    >
                                        変更を保存
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}