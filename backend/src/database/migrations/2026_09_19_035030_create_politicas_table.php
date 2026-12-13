<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('politicas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->string('nome');
            $table->string('versao');
            $table->string('descricao');
            $table->enum('status', ['Rascunho', 'Em Revisao', 'Publicada', 'Obsoleta']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('politicas');
    }
};
