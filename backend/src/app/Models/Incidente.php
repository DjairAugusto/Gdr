<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['user_id', 'data', 'hora', 'post_mortem'])]
class Incidente extends Model
{
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function ativos(): BelongsToMany
    {
        return $this->belongsToMany(Ativo::class, 'incidente_ativo');
    }
}
