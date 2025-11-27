<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\AddressOptionHistory;

class Member extends Model
{
    use HasFactory;

    protected $fillable = [
        'last_name',
        'first_name',
        'last_name_kana',
        'first_name_kana',
        'mobile',
        'email',
        'password',
        'postal_code',
        'prefecture',
        'city',
        'address',
        'building',
        'first_visit_date',
        'member_type',
        'address_service',
        'mail_forwarding',
        'registered_at',
        'member_type_changed_at',
        'status',
        'address_service_started_at',
        'address_service_ended_at',
        'mail_forwarding_started_at',
        'mail_forwarding_ended_at',
        'left_at',
        'akerun_user_id',
        'stripe_customer_id',
        'stripe_payment_method_id',
    ];

    protected $hidden = [
        'password',
    ];

    protected $casts = [
        'first_visit_date'          => 'date',
        'registered_at'             => 'datetime',
        'member_type_changed_at'    => 'datetime',
        'address_service'           => 'boolean',
        'mail_forwarding'           => 'boolean',
        'address_service_started_at'=> 'datetime',
        'address_service_ended_at'  => 'datetime',
        'mail_forwarding_started_at'=> 'datetime',
        'mail_forwarding_ended_at'  => 'datetime',
        'left_at'                   => 'datetime',
    ];

    /**
     * 紐づくソーシャルアカウント一覧
     */
    public function socialAccounts(): HasMany
    {
        return $this->hasMany(SocialAccount::class);
    }

    /**
     * リミットプラン履歴
     */
    public function limitPlanHistories(): HasMany
    {
        return $this->hasMany(LimitPlanHistory::class);
    }

    /**
     * 住所利用オプション履歴
     */
    public function addressOptionHistories(): HasMany
    {
        return $this->hasMany(AddressOptionHistory::class);
    }
}