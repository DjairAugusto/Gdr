<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['cnpj', 'nome', 'setor', 'porte', 'cnae'])]
class Organizacao extends Model
{
    use HasFactory;

    protected $table = 'organizacoes';

    public function usuarios(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function dimensoes(): HasMany
    {
        return $this->hasMany(Dimensao::class);
    }

    public function questionarios(): HasMany
    {
        return $this->hasMany(Questionario::class);
    }

    public function areas(): HasMany
    {
        return $this->hasMany(Area::class);
    }

    public function maturidades(): HasMany
    {
        return $this->hasMany(Maturidade::class);
    }
}
