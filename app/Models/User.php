<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'employee_number',
        'department',
        'license_type',
        'license_number',
        'license_expiry_date',
        'insurance_company',
        'insurance_policy_number',
        'insurance_type',
        'insurance_personal_liability',
        'insurance_property_liability',
        'insurance_expiry_date'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'license_expiry_date' => 'date',
            'insurance_expiry_date' => 'date',
        ];
    }

    /**
     * ユーザーの予約一覧
     */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    /**
     * ユーザーの運行記録一覧
     */
    public function operationRecords(): HasMany
    {
        return $this->hasMany(OperationRecord::class);
    }
}