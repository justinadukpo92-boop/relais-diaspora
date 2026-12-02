<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('users');
            $table->string('type', 20)
                ->comment('course|service|maison|construction');
            $table->string('title', 120);
            $table->text('description');
            $table->integer('budget_xof')->default(0);
            $table->string('location');
            $table->timestamp('deadline')->nullable();
            $table->string('status', 20)->default('published')
                ->comment('published|assigned|cancelled');
            $table->json('metadata')->default('{}');
            $table->timestamps();

            $table->index('status');
            $table->index('client_id');
            $table->index('type');
        });

        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('requests')->cascadeOnDelete();
            $table->foreignId('intervenant_id')->constrained('users');
            $table->integer('price_xof')->default(0);
            $table->integer('delay_hours');
            $table->text('message')->nullable();
            $table->string('status', 20)->default('pending')
                ->comment('pending|accepted|rejected');
            $table->timestamps();

            // Un intervenant ne propose qu'une fois par demande
            $table->unique(['request_id', 'intervenant_id']);
            $table->index('intervenant_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
        Schema::dropIfExists('requests');
    }
};
