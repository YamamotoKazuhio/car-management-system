<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OperationRecord extends Model
{
    // 一括代入を許可するカラムを指定
    protected $fillable = [
        'vehicle_id',
        'reservation_id',
        'user_id',
        'department',
        'user_name',
        'date',
        'start_mileage',
        'end_mileage',
        'total_mileage',
        'destination',
        'passengers',
        'notes',
        'status',
        'alcohol_check',
        'body_temperature',
        'sleep_hours',
    ];

    /**
     * 関連する予約
     */
    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }

    /**
     * 対象の車両
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * 運転したユーザー
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}