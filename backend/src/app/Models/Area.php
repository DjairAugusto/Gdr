<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['organizacao_id', 'user_id', 'nome'])]
class Area extends Model
{
    public function organizacao(): BelongsTo
    {
        return $this->belongsTo(Organizacao::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function dominios(): HasMany
    {
        return $this->hasMany(Dominio::class);
    }

    public function ativos(): HasMany
    {
        return $this->hasMany(Ativo::class);
    }

    public function maturidades(): HasMany
    {
        return $this->hasMany(Maturidade::class);
    }
}
