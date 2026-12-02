<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Un avis par partie et par mission (client note l'intervenant, et inversement)
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users');
            $table->smallInteger('rating');      // 1-5
            $table->text('comment')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['mission_id', 'author_id']);
        });

        // Abonnements Web Push (F15)
        Schema::create('push_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('endpoint')->unique();
            $table->text('p256dh_key');
            $table->text('auth_key');
            $table->timestamps();

            $table->index('user_id');
        });

        // Journal d'audit transverse
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('actor_id')->nullable()->constrained('users');
            $table->string('action', 64);
            $table->string('target', 120);       // ex: 'user:42', 'payment:7'
            $table->json('meta')->default('{}');
            $table->timestamp('created_at')->useCurrent();

            $table->index('actor_id');
            $table->index('target');
            $table->index(['action', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('push_subscriptions');
        Schema::dropIfExists('reviews');
    }
};
