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
    Schema::create('members', function (Blueprint $table) {
        $table->id();

        // 基本情報
        $table->string('last_name');
        $table->string('first_name');
        $table->string('last_name_kana');
        $table->string('first_name_kana');
        $table->string('mobile', 20)->nullable();

        // 連絡先
        $table->string('email')->unique();
        $table->string('password');

        // 住所
        $table->string('postal_code', 10);
        $table->string('prefecture');
        $table->string('city');
        $table->string('address');
        $table->string('building')->nullable();

        // 利用日
        $table->date('first_visit_date')->nullable(); // 初回来店予定日

        // 会員種別
        $table->enum('member_type', ['normal', 'limit', 'limit250']);

        // オプション
        $table->boolean('address_service')->default(false);  // 住所利用
        $table->boolean('mail_forwarding')->default(false);  // 郵便転送

        // 管理用の日時
        $table->timestamp('registered_at')->nullable();            // 会員登録日
        $table->timestamp('member_type_changed_at')->nullable();   // 会員種別変更日

        $table->string('status')->default('active');               // active / left など

        $table->timestamp('address_service_started_at')->nullable();
        $table->timestamp('address_service_ended_at')->nullable();
        $table->timestamp('mail_forwarding_started_at')->nullable();
        $table->timestamp('mail_forwarding_ended_at')->nullable();

        $table->timestamp('left_at')->nullable(); // 退会日

        $table->timestamps(); // created_at, updated_at
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('members');
    }
};