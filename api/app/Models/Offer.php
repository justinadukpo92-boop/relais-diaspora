<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['request_id', 'intervenant_id', 'price_xof', 'delay_hours', 'message', 'status'])]
class Offer extends Model
{
    protected function casts(): array
    {
        return [
            'price_xof' => 'integer',
            'delay_hours' => 'integer',
        ];
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(Request::class);
    }

    public function intervenant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'intervenant_id');
    }
}
