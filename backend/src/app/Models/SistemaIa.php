<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable([
    'organizacao_id',
    'user_id',
    'area_id',
    'nome',
    'versao',
    'tipo',
    'estagio',
    'responsavel_tecnico',
    'finalidade',
    'fontes_dados',
    'usa_dados_pessoais',
    'nivel_risco',
    'riscos_controles',
    'status',
])]
class SistemaIa extends Model
{
    protected $table = 'sistemas_ia';

    protected function casts(): array
    {
        return ['usa_dados_pessoais' => 'boolean'];
    }

    public function organizacao(): BelongsTo
    {
        return $this->belongsTo(Organizacao::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function ativos(): BelongsToMany
    {
        return $this->belongsToMany(Ativo::class, 'sistema_ia_ativo');
    }
}
