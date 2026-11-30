<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * ユーザー一覧画面
     */
    public function index(Request $request)
    {
        // 管理者チェック（一般ユーザーがアクセスした場合はダッシュボードへリダイレクト）
        if (!$request->user()->is_admin) {
            return redirect('/dashboard')->with('error', 'アクセス権限がありません。');
        }

        return Inertia::render('Users/Index', [
            'users' => User::all(),
        ]);
    }

    /**
     * ユーザー新規登録処理
     */
    public function store(Request $request)
    {
        if (!$request->user()->is_admin) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'employee_number' => ['required', 'string', 'max:50', 'unique:users'],
            'department' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:8'],
            'is_admin' => ['boolean'],
            'license_type' => ['nullable', 'string', 'max:255'],
            'license_number' => ['nullable', 'string', 'max:255'],
            'license_expiry_date' => ['nullable', 'date'],
            'insurance_company' => ['nullable', 'string', 'max:255'],
            'insurance_policy_number' => ['nullable', 'string', 'max:255'],
            'insurance_type' => ['nullable', 'string', 'max:255'],
            'insurance_personal_liability' => ['nullable', 'string', 'max:255'],
            'insurance_property_liability' => ['nullable', 'string', 'max:255'],
            'insurance_expiry_date' => ['nullable', 'date'], // 追加
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'employee_number' => $validated['employee_number'],
            'department' => $validated['department'],
            'password' => Hash::make($validated['password']),
            'is_admin' => $validated['is_admin'] ?? false,
            'license_type' => $validated['license_type'] ?? null,
            'license_number' => $validated['license_number'] ?? null,
            'license_expiry_date' => $validated['license_expiry_date'] ?? null,
            'insurance_company' => $validated['insurance_company'] ?? null,
            'insurance_policy_number' => $validated['insurance_policy_number'] ?? null,
            'insurance_type' => $validated['insurance_type'] ?? null,
            'insurance_personal_liability' => $validated['insurance_personal_liability'] ?? null,
            'insurance_property_liability' => $validated['insurance_property_liability'] ?? null,
            'insurance_expiry_date' => $validated['insurance_expiry_date'] ?? null, // 追加
        ]);

        return redirect()->route('users.index')->with('success', 'ユーザーを追加しました。');
    }

    /**
     * ユーザー更新処理
     */
    public function update(Request $request, User $user)
    {
        if (!$request->user()->is_admin) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'employee_number' => ['required', 'string', 'max:50', 'unique:users,employee_number,' . $user->id],
            'department' => ['required', 'string', 'max:100'],
            'is_admin' => ['boolean'],
            'password' => ['nullable', 'string', 'min:8'], // パスワードは任意変更
            'license_type' => ['nullable', 'string', 'max:255'],
            'license_number' => ['nullable', 'string', 'max:255'],
            'license_expiry_date' => ['nullable', 'date'],
            'insurance_company' => ['nullable', 'string', 'max:255'],
            'insurance_policy_number' => ['nullable', 'string', 'max:255'],
            'insurance_type' => ['nullable', 'string', 'max:255'],
            'insurance_personal_liability' => ['nullable', 'string', 'max:255'],
            'insurance_property_liability' => ['nullable', 'string', 'max:255'],
            'insurance_expiry_date' => ['nullable', 'date'], // 追加
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'employee_number' => $validated['employee_number'],
            'department' => $validated['department'],
            'is_admin' => $validated['is_admin'] ?? false,
            'license_type' => $validated['license_type'] ?? null,
            'license_number' => $validated['license_number'] ?? null,
            'license_expiry_date' => $validated['license_expiry_date'] ?? null,
            'insurance_company' => $validated['insurance_company'] ?? null,
            'insurance_policy_number' => $validated['insurance_policy_number'] ?? null,
            'insurance_type' => $validated['insurance_type'] ?? null,
            'insurance_personal_liability' => $validated['insurance_personal_liability'] ?? null,
            'insurance_property_liability' => $validated['insurance_property_liability'] ?? null,
            'insurance_expiry_date' => $validated['insurance_expiry_date'] ?? null, // 追加
        ];

        // パスワードが入力されている場合のみハッシュ化して更新
        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return redirect()->route('users.index')->with('success', 'ユーザー情報を更新しました。');
    }

    /**
     * ユーザー削除処理
     */
    public function destroy(Request $request, User $user)
    {
        if (!$request->user()->is_admin) {
            abort(403);
        }

        // 自分自身の削除を防ぐ安全対策
        if ($request->user()->id === $user->id) {
            return back()->withErrors(['error' => '自分自身のアカウントは削除できません。']);
        }

        $user->delete();

        return redirect()->route('users.index')->with('success', 'ユーザーを削除しました。');
    }
}