<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // members.password を NULL 許可にする
        DB::statement('ALTER TABLE members ALTER COLUMN password DROP NOT NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // 元に戻す（再び NOT NULL にする）
        DB::statement('ALTER TABLE members ALTER COLUMN password SET NOT NULL');
    }
};