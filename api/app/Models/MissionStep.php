<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['mission_id', 'status', 'note', 'photo_path', 'recorded_at'])]
class MissionStep extends Model
{
    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return ['recorded_at' => 'datetime'];
    }

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class);
    }
}
