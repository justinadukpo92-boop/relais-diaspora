<?php

use App\Models\Mission;
use Illuminate\Support\Facades\Broadcast;

// Canal privé par mission — réservé aux deux participants.
Broadcast::channel('mission.{mission}', function ($user, Mission $mission) {
    return $mission->request->client_id === $user->id
        || $mission->offer->intervenant_id === $user->id;
});
