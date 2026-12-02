<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users');
            $table->text('content');              // déjà filtré (contacts masqués)
            $table->char('original_hash', 64);   // SHA-256 du message original = preuve
            $table->timestamp('created_at')->useCurrent();

            $table->index(['mission_id', 'created_at']);
        });

        Schema::create('detection_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('mission_id')->nullable()->constrained('missions');
            $table->string('reason', 64);         // phone|email|url|reseau_social...
            $table->string('snippet', 255);       // extrait bloqué uniquement
            $table->string('status', 20)->default('open')->comment('open|handled');
            $table->foreignId('handled_by')->nullable()->constrained('users');
            $table->timestamp('handled_at')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detection_alerts');
        Schema::dropIfExists('messages');
    }
};
