<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vehicle extends Model
{
    protected $guarded = ['id'];

    /**
     * 車両の予約一覧
     */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    /**
     * 車両の運行記録一覧
     */
    public function operationRecords(): HasMany
    {
        return $this->hasMany(OperationRecord::class);
    }

    public function maintenances()
    {
        return $this->hasMany(Maintenance::class);
    }
}