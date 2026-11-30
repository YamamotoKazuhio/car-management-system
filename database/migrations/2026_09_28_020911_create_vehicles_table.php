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
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('car_model')->comment('車種・モデル名 (例: トヨタ プリウス)');
            $table->string('license_plate')->unique()->comment('車両ナンバー (例: 高崎 300 あ 12-34)');
            $table->string('vehicle_number')->nullable()->unique()->comment('管理番号・社内車両ID');
            $table->date('inspection_expiry_date')->comment('車検有効期限');
            
            // 保険・メンテナンス関連
            $table->string('insurance_company')->nullable()->comment('加入保険会社');
            $table->string('insurance_policy_number')->nullable()->comment('保険証券番号');
            $table->date('insurance_expiry_date')->nullable()->comment('保険満了日');
            
            // ステータス管理
            $table->string('status')->default('available')->comment('稼働ステータス (available:利用可能, in_use:使用中, maintenance:点検中)');
            $table->text('notes')->nullable()->comment('備考・特記事項');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
