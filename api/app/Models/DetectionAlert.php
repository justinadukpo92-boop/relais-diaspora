<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'mission_id', 'reason', 'snippet', 'status', 'handled_by', 'handled_at'])]
class DetectionAlert extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'handled_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
