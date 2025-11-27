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
        Schema::create('address_option_histories', function (Blueprint $table) {
            $table->id();

            // 会員ID（members.id）
            $table->unsignedBigInteger('member_id');

            // 住所利用の開始日・終了日
            $table->date('started_on');
            $table->date('ended_on')->nullable();

            // 備考
            $table->string('note', 1000)->nullable();

            $table->timestamps();

            // 外部キー制約
            $table->foreign('member_id')
                ->references('id')
                ->on('members')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('address_option_histories');
    }
};
