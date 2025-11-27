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
        Schema::create('limit_plan_histories', function (Blueprint $table) {
            $table->id();

            // 会員との紐付け
            $table->unsignedBigInteger('member_id');

            // リミットプランの利用期間
            $table->date('started_on');           // リミットプラン開始日
            $table->date('ended_on')->nullable(); // 終了日（現在利用中なら null）

            // 備考（任意メモ）
            $table->text('note')->nullable();

            $table->timestamps(); // created_at, updated_at

            // 外部キー制約
            $table->foreign('member_id')
                ->references('id')
                ->on('members')
                ->onDelete('cascade');

            // よく使いそうなインデックス
            $table->index(['member_id', 'started_on']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('limit_plan_histories');
    }
};
