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
        Schema::table('social_accounts', function (Blueprint $table) {
            // 会員ID（members.id への外部キー）
            $table->foreignId('member_id')
                ->constrained('members')
                ->onDelete('cascade');

            // プロバイダ名（例: google, microsoft）
            $table->string('provider', 50);

            // プロバイダ側のユーザーID
            $table->string('provider_user_id', 255);

            // プロバイダ側のメールアドレス（あれば保存）
            $table->string('email')->nullable();

            // アクセストークン関係（必要なら使う）
            $table->text('access_token')->nullable();
            $table->text('refresh_token')->nullable();
            $table->timestamp('token_expires_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('social_accounts', function (Blueprint $table) {
            // まず外部キー制約を削除
            $table->dropForeign(['member_id']);

            // カラムを削除
            $table->dropColumn([
                'member_id',
                'provider',
                'provider_user_id',
                'email',
                'access_token',
                'refresh_token',
                'token_expires_at',
            ]);
        });
    }
};
