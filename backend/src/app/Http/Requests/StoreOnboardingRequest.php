<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreOnboardingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'usuario.name' => ['required', 'string', 'max:255'],
            'usuario.email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'usuario.password' => ['required', 'string', 'min:8'],

            'organizacao.cnpj' => ['required', 'string', 'max:20', 'unique:organizacoes,cnpj'],
            'organizacao.nome' => ['required', 'string', 'max:255'],
            'organizacao.setor' => ['required', 'string', 'max:255'],
            'organizacao.porte' => ['required', 'in:Pequena,Media,Grande'],
            'organizacao.cnae' => ['required', 'string', 'max:255'],

            'area.nome' => ['required', 'string', 'max:255'],

            'dominio.nome' => ['required', 'string', 'max:255'],
            'dominio.descricao' => ['required', 'string'],

            'equipe.name' => ['required', 'string', 'max:255'],
            'equipe.email' => ['required', 'email', 'max:255', 'different:usuario.email', 'unique:users,email'],
            'equipe.papel' => ['required', 'string', 'exists:papeis,nome'],
        ];
    }
}
