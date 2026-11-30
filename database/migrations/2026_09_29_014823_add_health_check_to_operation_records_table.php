<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('operation_records', function (Blueprint $table) {
            $table->boolean('alcohol_check')->default(false)->after('passengers'); // アルコール検知有無（異常なし: false / 検出: true 等、または数値・文字列）
            $table->decimal('body_temperature', 4, 1)->nullable()->after('alcohol_check'); // 体温 (例: 36.5)
            $table->decimal('sleep_hours', 4, 1)->nullable()->after('body_temperature'); // 睡眠時間 (例: 7.0)
        });
    }

    public function down(): void
    {
        Schema::table('operation_records', function (Blueprint $table) {
            $table->dropColumn(['alcohol_check', 'body_temperature', 'sleep_hours']);
        });
    }
};