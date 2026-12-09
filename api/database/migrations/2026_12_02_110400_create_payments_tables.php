<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->unique()->constrained('missions');
            $table->integer('amount_xof')->default(0);
            $table->string('status', 32)->default('initiated')
                ->comment('initiated|awaiting_funds|escrowed|payout_sent|awaiting_confirmation|closed|disputed|refunded');
            $table->timestamps();
        });

        // JOURNAL IMMUTABLE — append-only : aucun UPDATE/DELETE applicatif.
        Schema::create('payment_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained('payments');
            $table->string('type', 64);           // webhook_received|otp_confirmed|...
            $table->json('payload');
            $table->timestamp('created_at')->useCurrent();

            $table->index('payment_id');
        });

        Schema::create('disputes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->unique()->constrained('payments');
            $table->foreignId('opened_by')->constrained('users');
            $table->text('reason');
            $table->string('status', 20)->default('open'); // <-- Ligne ajoutée
            $table->text('decision')->nullable();
            $table->foreignId('decided_by')->nullable()->constrained('users');
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disputes');
        Schema::dropIfExists('payment_events');
        Schema::dropIfExists('payments');
    }
};