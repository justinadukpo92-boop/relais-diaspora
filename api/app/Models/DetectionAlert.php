<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetectionAlert extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'mission_id',
        'reason',
        'snippet',
        'status',
        'handled_by',
        'handled_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'handled_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class);
    }
}