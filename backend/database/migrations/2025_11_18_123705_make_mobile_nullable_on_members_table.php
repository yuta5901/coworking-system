<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Postgres 用：mobile の NOT NULL 制約を外す
        DB::statement("
            ALTER TABLE members
              ALTER COLUMN mobile DROP NOT NULL
        ");
    }

    public function down(): void
    {
        // ロールバック用（基本使わないと思いますが一応）
        DB::statement("
            ALTER TABLE members
              ALTER COLUMN mobile SET NOT NULL
        ");
    }
};