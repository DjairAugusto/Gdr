<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maturidades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dimensao_id')->constrained('dimensoes');
            $table->foreignId('organizacao_id')->constrained('organizacoes');
            $table->foreignId('area_id')->constrained('areas');
            $table->integer('valor');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maturidades');
    }
};
