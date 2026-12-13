<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['politica_id', 'user_id', 'versao', 'snapshot'])]
class PoliticaVersao extends Model
{
    protected $table = 'politica_versoes';

    protected function casts(): array
    {
        return ['snapshot' => 'array'];
    }

    public function politica(): BelongsTo
    {
        return $this->belongsTo(Politica::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
