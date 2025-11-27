<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LimitPlanHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'member_id',
        'plan_type',
        'started_on',
        'ended_on',
        'note',
    ];

    protected $casts = [
        'started_on' => 'date',
        'ended_on'   => 'date',
    ];

    public function member()
    {
        return $this->belongsTo(Member::class);
    }
}