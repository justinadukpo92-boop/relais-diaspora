<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Le code doit être affichable par l'intervenant (GET delivery-code)
        // ET vérifiable par le client : on stocke hash (vérif) + chiffré (affichage).
        Schema::table('delivery_codes', function (Blueprint $table) {
            $table->text('code_enc')->nullable()->after('code_hash');
        });
    }

    public function down(): void
    {
        Schema::table('delivery_codes', function (Blueprint $table) {
            $table->dropColumn('code_enc');
        });
    }
};
