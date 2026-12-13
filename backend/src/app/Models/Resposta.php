<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['pergunta_id', 'nota'])]
class Resposta extends Model
{
    public function pergunta(): BelongsTo
    {
        return $this->belongsTo(Pergunta::class);
    }
}
