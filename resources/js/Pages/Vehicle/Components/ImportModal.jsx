import React from 'react';

export default function ImportModal({ show, onClose, form, fileInputRef, onSubmit }) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
                <h2 className="text-lg font-bold mb-4">車両CSVインポート</h2>
                <form onSubmit={onSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">CSVファイルを選択</label>
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept=".csv, application/vnd.ms-excel"
                            onChange={(e) => form.setData('file', e.target.files[0])}
                            className="w-full border rounded p-2 text-sm"
                        />
                        {form.errors.file && <div className="text-red-500 text-xs mt-1">{form.errors.file}</div>}
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="bg-yellow-600 text-white px-4 py-2 rounded text-sm hover:bg-yellow-700"
                        >
                            インポート実行
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}