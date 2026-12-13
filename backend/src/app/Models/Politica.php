<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['user_id', 'nome', 'versao', 'descricao', 'status'])]
class Politica extends Model
{
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function dimensoes(): BelongsToMany
    {
        return $this->belongsToMany(Dimensao::class, 'dimensao_politica');
    }
}
