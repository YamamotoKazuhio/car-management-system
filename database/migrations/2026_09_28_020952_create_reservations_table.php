<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            
            // 外部キー制約（usersテーブルおよびvehiclesテーブルとの紐付け）
            $table->foreignId('user_id')->constrained()->cascadeOnDelete()->comment('予約者ID');
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete()->comment('車両ID');
            
            // 予約日時
            $table->dateTime('start_time')->comment('利用開始日時');
            $table->dateTime('end_time')->comment('利用終了日時');
            
            // 目的やステータス
            $table->string('purpose')->comment('利用目的 (例: 営業回り、資材運搬等)');
            $table->string('status')->default('confirmed')->comment('予約ステータス (confirmed:確定, cancelled:キャンセル, completed:完了)');
            $table->text('notes')->nullable()->comment('備考');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};