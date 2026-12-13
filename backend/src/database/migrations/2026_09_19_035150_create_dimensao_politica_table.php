<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dimensao_politica', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dimensao_id')->constrained('dimensoes');
            $table->foreignId('politica_id')->constrained('politicas');
            $table->timestamps();

            $table->unique(['dimensao_id', 'politica_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dimensao_politica');
    }
};
