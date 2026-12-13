<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incidente_ativo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ativo_id')->constrained('ativos');
            $table->foreignId('incidente_id')->constrained('incidentes');
            $table->timestamps();

            $table->unique(['ativo_id', 'incidente_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incidente_ativo');
    }
};
