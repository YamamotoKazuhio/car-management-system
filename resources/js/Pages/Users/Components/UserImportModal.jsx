import React from 'react';

export default function UserImportModal({ show, importForm, onSubmit, onClose }) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
                <h2 className="text-lg font-bold mb-2">ユーザーCSVインポート</h2>
                <p className="text-xs text-gray-500 mb-4">
                    エクスポートしたCSVファイル形式に準じたファイルをアップロードしてください。
                </p>
                <form onSubmit={onSubmit}>
                    <div className="mb-4">
                        <input
                            type="file"
                            accept=".csv, .txt"
                            onChange={(e) => importForm.setData('file', e.target.files[0])}
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-yellow-50 file:text-yellow-700 hover:file:bg-yellow-100"
                        />
                        {importForm.errors.file && <div className="text-red-500 text-xs mt-1">{importForm.errors.file}</div>}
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
                            disabled={importForm.processing}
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