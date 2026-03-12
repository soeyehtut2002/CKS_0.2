<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $primaryKey = 'bookingId';
    
    protected $fillable = [
        'clientName',
        'scheduleTime',
        'serviceType',
        'primaryPhone',
        'secondaryPhone',
        'email',
        'notes'
    ];

    protected $casts = [
        'scheduleTime' => 'datetime',
    ];

    /**
     * Scope for search functionality
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('clientName', 'LIKE', "%{$search}%")
              ->orWhere('serviceType', 'LIKE', "%{$search}%")
              ->orWhere('primaryPhone', 'LIKE', "%{$search}%")
              ->orWhere('email', 'LIKE', "%{$search}%")
              ->orWhere('notes', 'LIKE', "%{$search}%");
        });
    }

    /**
     * Scope for date filtering
     */
    public function scopeByDate($query, $date)
    {
        if ($date) {
            return $query->whereDate('scheduleTime', $date);
        }
        return $query;
    }

    /**
     * Scope for ordering
     */
    public function scopeOrdered($query, $orderBy = 'scheduleTime', $order = 'asc')
    {
        return $query->orderBy($orderBy, $order);
    }
}