<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // mobile を NULL 許可にする（PostgreSQL 用）
        DB::statement('
            ALTER TABLE members
              ALTER COLUMN mobile DROP NOT NULL
        ');
    }

    public function down(): void
    {
        // ロールバック時に NOT NULL を戻す（基本使わない想定）
        DB::statement('
            ALTER TABLE members
              ALTER COLUMN mobile SET NOT NULL
        ');
    }
};