<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->unique()->constrained('requests');
            $table->foreignId('offer_id')->unique()->constrained('offers');
            $table->string('status', 32)->default('assigned')
                ->comment('assigned|in_progress|proof_deposited|in_route|delivered|confirmed|cancelled');
            $table->timestamps();
        });

        Schema::create('mission_steps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->string('status', 32);
            $table->text('note')->nullable();
            $table->string('photo_path')->nullable(); // disque privé
            $table->timestamp('recorded_at')->useCurrent();

            $table->index('mission_id');
        });

        // Code de remise 6 chiffres — hashé, jamais en clair
        Schema::create('delivery_codes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->unique()->constrained('missions')->cascadeOnDelete();
            $table->string('code_hash');
            $table->timestamp('revealed_at')->nullable();
            $table->timestamp('used_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_codes');
        Schema::dropIfExists('mission_steps');
        Schema::dropIfExists('missions');
    }
};
