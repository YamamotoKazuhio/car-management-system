import React from 'react';

export default function CalendarSection({
    currentYear,
    currentMonth,
    changeMonth,
    calendarDays
}) {
    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-700">
                    {currentYear}年 {currentMonth}月 予約状況カレンダー <span className="text-xs text-gray-500 font-normal">（日付をクリックして新規予約）</span>
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => changeMonth(-1)}
                        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium text-gray-700"
                    >
                        前の月
                    </button>
                    <button
                        onClick={() => changeMonth(1)}
                        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium text-gray-700"
                    >
                        次の月
                    </button>
                </div>
            </div>

            {/* 曜日ヘッダー */}
            <div className="grid grid-cols-7 gap-px text-center font-bold text-sm text-gray-600 py-2 bg-gray-50 rounded-t">
                <div className="text-red-500">日</div>
                <div>月</div>
                <div>火</div>
                <div>水</div>
                <div>木</div>
                <div>金</div>
                <div className="text-blue-500">土</div>
            </div>

            {/* カレンダー本体グリッド */}
            <div className="grid grid-cols-7 gap-px bg-gray-200">
                {calendarDays}
            </div>

            {/* 凡例 */}
            <div className="flex items-center gap-6 mt-4 text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span> 空きあり
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-yellow-500 rounded-full"></span> 極わずか
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span> 空き無し
                </div>
            </div>
        </div>
    );
}