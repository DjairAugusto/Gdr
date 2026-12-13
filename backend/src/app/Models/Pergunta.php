<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['dimensao_id', 'questionario_id', 'enunciado', 'peso', 'obrigatoria', 'ordem', 'ativo'])]
class Pergunta extends Model
{
    public function dimensao(): BelongsTo
    {
        return $this->belongsTo(Dimensao::class);
    }

    public function questionario(): BelongsTo
    {
        return $this->belongsTo(Questionario::class);
    }

    public function respostas(): HasMany
    {
        return $this->hasMany(Resposta::class);
    }
}
