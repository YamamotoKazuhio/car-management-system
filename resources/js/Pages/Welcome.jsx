import React from 'react';
import { Link } from '@inertiajs/react';

export default function Welcome() { // ← 必ず "export default" がついていること
    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center">
            <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">社用車管理システム</h1>
                <p className="text-gray-600 mb-6">社用車の予約、運行記録、車両メンテナンスを<br />一元管理します。</p>
                <Link
                    href="/login"
                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
                >
                    ログイン画面へ
                </Link>
            </div>
        </div>
    );
}