import React from 'react';
import { Link } from '@inertiajs/react';

export default function UserManual() {
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
                {/* ヘッダー */}
                <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold">社有車管理システム 利用マニュアル</h1>
                    <Link
                        href="/car-management-system/dashboard"
                        className="bg-blue-700 hover:bg-blue-800 text-white px-3 py-2 rounded text-sm transition"
                    >
                        ダッシュボードへ戻る
                    </Link>
                </div>

                {/* 本文コンテンツ */}
                <div className="p-6 space-y-6 text-gray-800">
                    {/* 導入 */}
                    <section>
                        <p className="text-sm leading-relaxed text-gray-600">
                            本システムは、社有車の予約、利用開始（鍵の受け取り）、運行記録の入力、および返却処理を行うためのシステムです。<br />安全かつ円滑な運用のため、以下の手順とルールを必ず守ってご利用ください。
                        </p>
                    </section>

                    <hr className="border-gray-200" />

                    {/* セクション1 */}
                    <section className="space-y-2">
                        <h2 className="text-lg font-bold text-blue-900 border-l-4 border-blue-600 pl-3">
                            1. ご利用前の準備と有効期限チェック
                        </h2>
                        <ul className="list-disc list-inside text-sm space-y-1 text-gray-700 pl-2">
                            <li>
                                <strong>ユーザー情報・免許証・保険情報の登録</strong>：<br /> システムを利用する前に、管理者にて社員情報、免許情報（免許種類・番号・有効期限）、および保険情報が登録されていることを確認してください。
                            </li>
                            <li>
                                <strong>自動有効期限チェック</strong>：<br /> 予約や新規登録を行う際に、運転免許証および保険契約の有効期限が自動でチェックされます。<br />
                                <span className="text-red-600 font-semibold">【エラーとなる場合】</span> 期限切れ、または保険契約期限まで30日未満の場合は予約・登録ができません。<br />
                                <span className="text-yellow-600 font-semibold">【警告が出る場合】</span> 免許証の有効期限が1ヶ月未満、または保険契約期限が60日未満の場合は警告が表示されます。<br />        早めに更新手続きを行ってください。
                            </li>
                        </ul>
                    </section>

                    {/* セクション2 */}
                    <section className="space-y-2">
                        <h2 className="text-lg font-bold text-blue-900 border-l-4 border-blue-600 pl-3">
                            2. 社有車利用の流れ（出発前・予約）
                        </h2>
                        <ol className="list-decimal list-inside text-sm space-y-1 text-gray-700 pl-2">
                            <li>
                                <strong>予約・申請</strong>：<br /> ダッシュボードやカレンダー画面から社有車の予約と<strong>運行記録の仮登録</strong>を行います。<br />カレンダーの特定の日付をクリックして遷移した場合は、その日付が自動的に利用日としてセットされます。
                            </li>
                            <li>
                                <strong>鍵とガソリンカードの受け取り</strong>：<br /> システム登録後、実際に社有車を利用する際は、<strong>必ず管理者から「車の鍵」と「ガソリンカード」を預かって</strong>から出発してください。
                            </li>
                        </ol>
                    </section>

                    {/* セクション3 */}
                    <section className="space-y-2">
                        <h2 className="text-lg font-bold text-blue-900 border-l-4 border-blue-600 pl-3">
                            3. 運行中のルール（給油について）
                        </h2>
                        <ul className="list-disc list-inside text-sm space-y-1 text-gray-700 pl-2">
                            <li>
                                <strong>ガソリンの満タン返却</strong>：<br /> 利用中に給油を行った場合、または走行距離や残量に応じて、<strong>必ずガソリンを満タンにしてから返却</strong>してください。<br /> 給油の際は、事前に預かったガソリンカードをご利用ください。
                            </li>
                        </ul>
                    </section>

                    {/* セクション4（強調・警告） */}
                    <section className="space-y-3 bg-red-50 border-2 border-red-200 rounded-lg p-4">
                        <h2 className="text-lg font-bold text-red-800 flex items-center gap-2">
                            <span>⚠️</span> 4. 利用終了・返却時の重要手順（必ずお読みください）
                        </h2>
                        <div className="bg-white border-l-4 border-red-500 p-3 text-sm text-red-900 font-semibold shadow-sm">
                            【重要】運行記録を最後まで入力して登録しないと、返却完了になりません！
                        </div>
                        <p className="text-sm text-gray-700">
                            社有車を物理的に駐車場に戻すだけでは、システム上の手続きは完了していません。<br /><strong>運行記録を完全に入力して正しく登録を行わないと、いつまで経っても社用車を「返却したこと」になりません</strong>ので、十分にご注意ください。
                        </p>
                        <div className="text-sm space-y-2 text-gray-700 pt-1">
                            <p className="font-bold">【返却・登録手順】</p>
                            <ol className="list-decimal list-inside space-y-1 pl-2">
                                <li><strong>運行記録の入力</strong>：目的地、走行距離、給油量、その他必要事項を抜け漏れなく正確に入力してください。</li>
                                <li><strong>データの登録（完了処理）</strong>：入力内容に不備がないことを確認し、必ず「登録（完了）」ボタンを押してデータを保存してください。</li>
                                <li><strong>鍵とガソリンカードの返却</strong>：システムでの登録が完了したら、預かっていた「車の鍵」と「ガソリンカード」を速やかに管理者に返却してください。</li>
                            </ol>
                        </div>
                    </section>

                    {/* セクション5 */}
                    <section className="space-y-2">
                        <h2 className="text-lg font-bold text-blue-900 border-l-4 border-blue-600 pl-3">
                            5. お問い合わせ・トラブル時の連絡先
                        </h2>
                        <p className="text-sm text-gray-700 pl-2">
                            操作方法が分からない場合や、システムエラー、事故・トラブルが発生した場合は、速やかにシステム管理者までご連絡ください。
                        </p>
                    </section>
                </div>

                {/* フッター */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 text-right">
                    <Link
                        href="/car-management-system/dashboard"
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm transition"
                    >
                        ダッシュボードへ戻る
                    </Link>
                </div>
            </div>
        </div>
    );
}