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
        Schema::table('users', function (Blueprint $table) {
            // 社員情報
            $table->string('employee_number')->unique()->after('id')->comment('社員番号');
            $table->string('department')->nullable()->after('employee_number')->comment('部署名');

            // 運転免許情報
            $table->string('license_type')->nullable()->comment('保有免許の種類 (例: 中型自動車第一種運転免許（8t限定）)');
            $table->string('license_number')->nullable()->comment('免許証番号');
            $table->date('license_expiry_date')->nullable()->comment('免許有効期限');

            // 任意保険情報
            $table->string('insurance_company')->nullable()->comment('契約先保険会社');
            $table->string('insurance_policy_number')->nullable()->comment('証券番号');
            $table->string('insurance_type')->nullable()->comment('保険の種類');
            $table->string('insurance_personal_liability')->nullable()->comment('対人保証額');
            $table->string('insurance_property_liability')->nullable()->comment('対物保証額');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'employee_number',
                'department',
                'license_type',
                'license_number',
                'license_expiry_date',
                'insurance_company',
                'insurance_policy_number',
                'insurance_type',
                'insurance_personal_liability',
                'insurance_property_liability',
            ]);
        });
    }
};