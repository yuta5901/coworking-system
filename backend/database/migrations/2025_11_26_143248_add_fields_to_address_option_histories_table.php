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
        Schema::table('address_option_histories', function (Blueprint $table) {
            if (!Schema::hasColumn('address_option_histories', 'member_id')) {
                $table->unsignedBigInteger('member_id')->after('id');
            }
            if (!Schema::hasColumn('address_option_histories', 'started_on')) {
                $table->date('started_on')->nullable()->after('member_id');
            }
            if (!Schema::hasColumn('address_option_histories', 'ended_on')) {
                $table->date('ended_on')->nullable()->after('started_on');
            }
            if (!Schema::hasColumn('address_option_histories', 'note')) {
                $table->string('note', 1000)->nullable()->after('ended_on');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('address_option_histories', function (Blueprint $table) {
            if (Schema::hasColumn('address_option_histories', 'member_id')) {
                $table->dropColumn('member_id');
            }
            if (Schema::hasColumn('address_option_histories', 'started_on')) {
                $table->dropColumn('started_on');
            }
            if (Schema::hasColumn('address_option_histories', 'ended_on')) {
                $table->dropColumn('ended_on');
            }
            if (Schema::hasColumn('address_option_histories', 'note')) {
                $table->dropColumn('note');
            }
        });
    }
};
