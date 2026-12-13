<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['organizacao_id', 'nome', 'pergunta'])]
class Dimensao extends Model
{
    protected $table = 'dimensoes';

    public function organizacao(): BelongsTo
    {
        return $this->belongsTo(Organizacao::class);
    }

    public function perguntas(): HasMany
    {
        return $this->hasMany(Pergunta::class);
    }

    public function maturidades(): HasMany
    {
        return $this->hasMany(Maturidade::class);
    }

    public function iniciativas(): BelongsToMany
    {
        return $this->belongsToMany(Iniciativa::class, 'dimensao_iniciativa');
    }

    public function politicas(): BelongsToMany
    {
        return $this->belongsToMany(Politica::class, 'dimensao_politica');
    }
}
