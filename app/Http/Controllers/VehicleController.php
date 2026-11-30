<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Vehicle;
use App\Models\Maintenance;
use Illuminate\Support\Facades\DB;

class VehicleController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Vehicle/Index', [
            'auth' => [
                'user' => $request->user(),
            ],
            'vehicles' => Vehicle::with('maintenances')->latest()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'car_model' => 'required|string|max:255',
            'license_plate' => 'required|string|max:255|unique:vehicles',
            'capacity' => 'nullable|integer|min:1|max:100',
            'acquisition_date' => 'nullable|date',
            'mileage' => 'nullable|numeric|min:0',
        ]);

        Vehicle::create($request->all());

        return redirect()->route('vehicles.index')->with('success', '車両を登録しました。');
    }

    public function update(Request $request, Vehicle $vehicle)
    {
        $request->validate([
            'car_model' => 'required|string|max:255',
            'license_plate' => 'required|string|max:255|unique:vehicles,license_plate,' . $vehicle->id,
            'capacity' => 'nullable|integer|min:1|max:100',
            'acquisition_date' => 'nullable|date',
            'mileage' => 'nullable|numeric|min:0',
        ]);

        $vehicle->update($request->all());

        return redirect()->route('vehicles.index')->with('success', '車両情報を更新しました。');
    }

    public function destroy(Vehicle $vehicle)
    {
        $vehicle->delete();

        return redirect()->route('vehicles.index')->with('success', '車両を削除しました。');
    }

    public function storeMaintenance(Request $request, Vehicle $vehicle)
    {
        $request->validate([
            'maintenance_date' => 'required|date',
            'type' => 'required|string|max:255',
            'cost' => 'nullable|numeric|min:0',
            'details' => 'required|string',
        ]);

        $vehicle->maintenances()->create($request->all());

        return redirect()->route('vehicles.index')->with('success', 'メンテナンス記録を追加しました。');
    }

    // 追加: メンテナンス記録の更新
    public function updateMaintenance(Request $request, Maintenance $maintenance)
    {
        $request->validate([
            'maintenance_date' => 'required|date',
            'type' => 'required|string|max:255',
            'cost' => 'nullable|numeric|min:0',
            'details' => 'required|string',
        ]);

        $maintenance->update($request->all());

        return redirect()->route('vehicles.index')->with('success', 'メンテナンス記録を更新しました。');
    }

    // 追加: メンテナンス記録の削除
    public function destroyMaintenance(Maintenance $maintenance)
    {
        $maintenance->delete();

        return redirect()->route('vehicles.index')->with('success', 'メンテナンス記録を削除しました。');
    }

    /**
     * 車両情報のCSVエクスポート
     */
    public function export()
    {
        $fileName = 'vehicles_' . date('Y-m-d') . '.csv';
        $vehicles = Vehicle::latest()->get();

        $headers = [
            "Content-type" => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];

        $callback = function() use ($vehicles) {
            $file = fopen('php://output', 'w');
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($file, ['ID', '乗車定員','車種・モデル', 'ナンバープレート', '取得日', '走行距離(km)']);

            foreach ($vehicles as $vehicle) {
                fputcsv($file, [
                    $vehicle->id,
                    $vehicle->capacity,
                    $vehicle->car_model,
                    $vehicle->license_plate,
                    $vehicle->acquisition_date,
                    $vehicle->mileage,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * 車両情報のCSVインポート
     */
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:2048',
        ]);

        $file = $request->file('file');
        $path = $file->getRealPath();
        
        $content = file_get_contents($path);
        if ($content === false) {
            return back()->withErrors(['file' => 'ファイルを開けませんでした。']);
        }

        $encoding = mb_detect_encoding($content, ['UTF-8', 'SJIS-win', 'eucJP-win'], true);
        if ($encoding && $encoding !== 'UTF-8') {
            $content = mb_convert_encoding($content, 'UTF-8', $encoding);
        }

        $stream = fopen('php://temp', 'r+');
        fwrite($stream, $content);
        rewind($stream);

        $header = fgetcsv($stream);
        
        if (isset($header[0])) {
            $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', $header[0]);
        }

        $importedCount = 0;

        try {
            DB::transaction(function () use ($stream, &$importedCount) {
                while (($row = fgetcsv($stream)) !== false) {
                    if (count($row) < 3) continue;

                    $carModel = $row[1] ?? null;
                    $licensePlate = $row[2] ?? null;
                    $acquisitionDate = !empty($row[3]) ? $row[3] : null;
                    $mileage = !empty($row[4]) ? $row[4] : 0;

                    if ($carModel && $licensePlate) {
                        Vehicle::updateOrCreate(
                            ['license_plate' => $licensePlate],
                            [
                                'car_model' => $carModel,
                                'acquisition_date' => $acquisitionDate,
                                'mileage' => $mileage,
                            ]
                        );
                        $importedCount++;
                    }
                }
            });
        } catch (\Exception $e) {
            fclose($stream);
            return back()->withErrors(['file' => 'インポート処理中にエラーが発生しました: ' . $e->getMessage()]);
        }

        fclose($stream);

        return redirect()->route('vehicles.index')->with('success', "CSVファイルから {$importedCount} 件の車両情報をインポートしました。");
    }
}