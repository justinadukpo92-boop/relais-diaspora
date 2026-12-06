<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['request_id', 'offer_id', 'status'])]
class Mission extends Model
{
    protected function casts(): array
    {
        return ['request_id' => 'integer', 'offer_id' => 'integer'];
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(Request::class);
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function steps(): HasMany
    {
        return $this->hasMany(MissionStep::class);
    }

    public function deliveryCode(): HasOne
    {
        return $this->hasOne(DeliveryCode::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }
}
