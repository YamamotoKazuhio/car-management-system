<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete(); // 対象車両
            $table->date('maintenance_date'); // 実施日（または予定日）
            $table->string('type'); // 整備種類（例: 車検, 定期点検, 修理, オイル交換）
            $table->integer('cost')->nullable(); // 費用
            $table->text('details'); // 作業内容・備考
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenances');
    }
};
