<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 会員登録フォームから必須にしていない項目は、DB も NULL を許可する
        // （すでに nullable になっているカラムに対して DROP NOT NULL しても問題ありません）
        DB::statement('
            ALTER TABLE members
              ALTER COLUMN password DROP NOT NULL,
              ALTER COLUMN mobile DROP NOT NULL,
              ALTER COLUMN postal_code DROP NOT NULL,
              ALTER COLUMN prefecture DROP NOT NULL,
              ALTER COLUMN city DROP NOT NULL,
              ALTER COLUMN address DROP NOT NULL,
              ALTER COLUMN building DROP NOT NULL,
              ALTER COLUMN first_visit_date DROP NOT NULL,
              ALTER COLUMN registered_at DROP NOT NULL,
              ALTER COLUMN member_type_changed_at DROP NOT NULL,
              ALTER COLUMN address_service_started_at DROP NOT NULL,
              ALTER COLUMN address_service_ended_at DROP NOT NULL,
              ALTER COLUMN mail_forwarding_started_at DROP NOT NULL,
              ALTER COLUMN mail_forwarding_ended_at DROP NOT NULL,
              ALTER COLUMN left_at DROP NOT NULL
        ');
    }

    public function down(): void
    {
        // ロールバック時に NOT NULL を戻しますが、
        // 実運用では基本ロールバックしない想定です。
        DB::statement('
            ALTER TABLE members
              ALTER COLUMN password SET NOT NULL,
              ALTER COLUMN mobile SET NOT NULL,
              ALTER COLUMN postal_code SET NOT NULL,
              ALTER COLUMN prefecture SET NOT NULL,
              ALTER COLUMN city SET NOT NULL,
              ALTER COLUMN address SET NOT NULL,
              ALTER COLUMN building SET NOT NULL,
              ALTER COLUMN first_visit_date SET NOT NULL,
              ALTER COLUMN registered_at SET NOT NULL,
              ALTER COLUMN member_type_changed_at SET NOT NULL,
              ALTER COLUMN address_service_started_at SET NOT NULL,
              ALTER COLUMN address_service_ended_at SET NOT NULL,
              ALTER COLUMN mail_forwarding_started_at SET NOT NULL,
              ALTER COLUMN mail_forwarding_ended_at SET NOT NULL,
              ALTER COLUMN left_at SET NOT NULL
        ');
    }
};
