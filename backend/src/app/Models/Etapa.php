<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['iniciativa_id', 'descricao', 'status'])]
class Etapa extends Model
{
    public function iniciativa(): BelongsTo
    {
        return $this->belongsTo(Iniciativa::class);
    }
}
