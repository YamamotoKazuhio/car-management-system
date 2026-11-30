<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Maintenance extends Model
{
    protected $fillable = [
        'vehicle_id',
        'maintenance_date',
        'type',
        'cost',
        'details',
    ];

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }
}
