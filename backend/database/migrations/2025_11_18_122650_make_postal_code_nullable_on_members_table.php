<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // postal_code を NULL 許可にする
        DB::statement('ALTER TABLE members ALTER COLUMN postal_code DROP NOT NULL');
    }

    public function down(): void
    {
        // ロールバック時は NOT NULL に戻す
        DB::statement('ALTER TABLE members ALTER COLUMN postal_code SET NOT NULL');
    }
};