<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'questionario_id', 'data', 'hora'])]
class UsuarioQuestionario extends Model
{
    protected $table = 'usuario_questionario';

    protected function casts(): array
    {
        return [
            'data' => 'date',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function questionario(): BelongsTo
    {
        return $this->belongsTo(Questionario::class);
    }
}
