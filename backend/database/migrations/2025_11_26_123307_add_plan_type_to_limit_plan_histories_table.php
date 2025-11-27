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
        Schema::table('limit_plan_histories', function (Blueprint $table) {
            // リミットプランの種類（例: limit250 / limit330）
            $table->string('plan_type', 20)
                ->default('limit330')
                ->after('id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('limit_plan_histories', function (Blueprint $table) {
            $table->dropColumn('plan_type');
        });
    }
};
