<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    // On désactive les colonnes updated_at car la table n'a que created_at
    public $timestamps = false;

    protected $fillable = [
        'mission_id',
        'sender_id',
        'content',
        'original_hash',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}