<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dimensao_iniciativa', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dimensao_id')->constrained('dimensoes');
            $table->foreignId('iniciativa_id')->constrained('iniciativas');
            $table->timestamps();

            $table->unique(['dimensao_id', 'iniciativa_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dimensao_iniciativa');
    }
};
