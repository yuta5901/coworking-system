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
        Schema::create('social_accounts', function (Blueprint $table) {
            $table->id();

            // 会員ID（members.id への外部キー）
            $table->foreignId('member_id')
                ->constrained('members')
                ->onDelete('cascade');

            // プロバイダ名（例: google, microsoft）
            $table->string('provider', 50);

            // プロバイダ側のユーザーID（Google の sub / Microsoft の id など）
            $table->string('provider_user_id');

            // プロバイダから取得したメールアドレス
            // （会員のメインメールアドレスと違ってもOK）
            $table->string('email')->nullable();

            // アクセストークンなど（必要に応じて使う）
            $table->string('access_token', 2048)->nullable();
            $table->string('refresh_token', 2048)->nullable();
            $table->timestampTz('token_expires_at')->nullable();

            $table->timestamps();

            // 同じ provider + provider_user_id の組み合わせは 1件だけ
            $table->unique(['provider', 'provider_user_id']);

            // 1会員につき、同じ provider は1つだけに制限（例: Google アカウント1つ）
            $table->unique(['member_id', 'provider']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('social_accounts');
    }
};