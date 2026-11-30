<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OperationRecordController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\ReservationController;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

// --- 未認証時のフォールバック用 login ルート（親ポータルへ誘導） ---
Route::get('/login', function () {
    return redirect('http://18.182.179.224/')
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache');
})->name('login');

Route::post('/login', [AuthenticatedSessionController::class, 'store']);

// --- ログアウト処理 ---
Route::match(['get', 'post'], '/logout', function (Request $request) {
    Auth::guard('web')->logout();

    $request->session()->invalidate();
    $request->session()->regenerateToken();

    $targetUrl = 'http://18.182.179.224/';

    return redirect($targetUrl)
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache')
        ->header('Expires', 'Sat, 26 Jul 1997 05:00:00 GMT');
})->name('logout');

// トップページ
Route::get('/', function () {
    if (!Auth::check()) {
        return redirect('http://18.182.179.224/')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache');
    }

    return Inertia::render('Welcome')
        ->toResponse(request())
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache');
});

// --- ダッシュボード：未認証なら親ポータルへ弾き、キャッシュを持たせない ---
Route::get('/dashboard', function (Request $request) {
    if (!Auth::check()) {
        return redirect('http://18.182.179.224/')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache');
    }

    // コントローラーの処理を呼び出してレスポンスを取得し、キャッシュ無効化ヘッダーを強制付与
    $response = (new DashboardController)->index($request);

    if ($response instanceof \Symfony\Component\HttpFoundation\Response) {
        return $response
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Expires', 'Sat, 26 Jul 1997 05:00:00 GMT');
    }

    return $response;
})->middleware(['auth'])->name('dashboard');

// --- SSO自動ログイン用エンドポイント ---
Route::get('/sso-login', function (Request $request) {
    $email = $request->query('email');
    $expires = $request->query('expires');
    $signature = $request->query('signature');

    // 1. 有効期限のチェック
    if (!$expires || now()->timestamp > (int)$expires) {
        abort(403, 'SSO URL has expired.');
    }

    // 2. 署名の検証
    $appKey = env('PARENT_APP_KEY', config('app.key'));
    $expectedSignature = hash_hmac('sha256', $email . $expires, $appKey);

    if (!hash_equals($expectedSignature, (string)$signature)) {
        abort(403, 'Invalid signature.');
    }

    // 3. ユーザーの取得（存在しない場合は自動作成）
    $user = User::where('email', $email)->first();

    if (!$user) {
        $user = User::create([
            'name' => explode('@', $email)[0],
            'email' => $email,
            'password' => bcrypt(str()->random(16)),
        ]);
    }

    Auth::login($user);
    $request->session()->regenerate();

    return redirect()->route('dashboard')
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache');
})->name('sso.login');

// 認証済みユーザー用ルート（ダッシュボード以外の機能群）
Route::middleware(['auth'])->group(function () {
    // 予約機能ルート
    Route::post('/reservations', [ReservationController::class, 'store'])->name('reservations.store');
    Route::put('/reservations/{reservation}', [ReservationController::class, 'update'])->name('reservations.update');
    Route::delete('/reservations/{reservation}', [ReservationController::class, 'destroy'])->name('reservations.destroy');

    // 管理者用ユーザー管理ルート
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::get('/users/export', [UserController::class, 'export'])->name('users.export');
    Route::post('/users/import', [UserController::class, 'import'])->name('users.import');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    // 管理者用車両管理ルート
    Route::get('/vehicles', [VehicleController::class, 'index'])->name('vehicles.index');
    Route::post('/vehicles', [VehicleController::class, 'store'])->name('vehicles.store');
    
    // 車両のCSVインポート・エクスポート用ルート
    Route::get('/vehicles/export', [VehicleController::class, 'export'])->name('vehicles.export');
    Route::post('/vehicles/import', [VehicleController::class, 'import'])->name('vehicles.import');

    Route::put('/vehicles/{vehicle}', [VehicleController::class, 'update'])->name('vehicles.update');
    Route::delete('/vehicles/{vehicle}', [VehicleController::class, 'destroy'])->name('vehicles.destroy');
    Route::post('/vehicles/{vehicle}/maintenances', [VehicleController::class, 'storeMaintenance'])->name('vehicles.maintenances.store');

    // メンテナンス記録の編集・削除用ルート
    Route::put('/maintenances/{maintenance}', [VehicleController::class, 'updateMaintenance'])->name('maintenances.update');
    Route::delete('/maintenances/{maintenance}', [VehicleController::class, 'destroyMaintenance'])->name('maintenances.destroy');

    // --- 運行記録関連ルート ---
    Route::get('/operation-records', [OperationRecordController::class, 'index'])->name('operation-records.index');
    Route::get('/operation-records/export', [OperationRecordController::class, 'export'])->name('operation-records.export');
    
    // 新規作成画面
    Route::get('/operation-records/create', [OperationRecordController::class, 'create'])->name('operation-records.create');
    
    Route::post('/operation-records', [OperationRecordController::class, 'store'])->name('operation-records.store');
    
    // 個別詳細・編集画面
    Route::get('/operation-records/{operationRecord}/edit', [OperationRecordController::class, 'edit'])->name('operation-records.edit');
    
    Route::put('/operation-records/{operationRecord}', [OperationRecordController::class, 'update'])->name('operation-records.update');
    Route::delete('/operation-records/{operationRecord}', [OperationRecordController::class, 'destroy'])->name('operation-records.destroy');

    // ユーザーマニュアルページ
    Route::get('/manual', function () {
        return Inertia::render('Manual/UserManual');
    })->name('manual');
});