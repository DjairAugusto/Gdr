<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'nome',
    'versao',
    'descricao',
    'objetivo',
    'escopo',
    'responsavel_documento',
    'aprovador_autorizado',
    'formato_conteudo',
    'conteudo_documento',
    'arquivo_path',
    'observacao_revisao',
    'status',
])]
class Politica extends Model
{
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function dimensoes(): BelongsToMany
    {
        return $this->belongsToMany(Dimensao::class, 'dimensao_politica');
    }

    public function versoes(): HasMany
    {
        return $this->hasMany(PoliticaVersao::class);
    }
}
