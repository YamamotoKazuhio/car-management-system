<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('operation_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->string('department')->nullable();        // 利用者部署名
            $table->string('user_name')->nullable();         // 利用者名
            $table->date('date');                            // 利用日
            $table->decimal('start_mileage', 8, 1)->nullable(); // 利用前走行距離
            $table->decimal('end_mileage', 8, 1)->nullable();   // 利用後走行距離
            $table->decimal('total_mileage', 8, 1)->nullable(); // 利用距離
            $table->string('destination');                   // 行先・訪問先
            $table->string('passengers')->nullable();        // 同乗者
            $table->text('notes')->nullable();               // 備考
            $table->string('status')->default('draft');      // ステータス (draft / registered)
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('operation_records');
    }
};