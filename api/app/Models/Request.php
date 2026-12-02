<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['client_id', 'type', 'title', 'description', 'budget_xof', 'location', 'deadline', 'status', 'metadata'])]
class Request extends Model
{
    protected function casts(): array
    {
        return [
            'deadline' => 'datetime',
            'metadata' => 'array',
            'budget_xof' => 'integer',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }
}
