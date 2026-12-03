<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['mission_id', 'code_hash', 'code_enc', 'revealed_at', 'used_at'])]
class DeliveryCode extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'code_enc' => 'encrypted',
            'revealed_at' => 'datetime',
            'used_at' => 'datetime',
        ];
    }

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class);
    }
}
