<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreOrganizacaoRequest extends FormRequest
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
            'cnpj' => ['required', 'string', 'max:20', 'unique:organizacoes,cnpj'],
            'nome' => ['required', 'string', 'max:255'],
            'setor' => ['required', 'string', 'max:255'],
            'porte' => ['required', 'in:Pequena,Media,Grande'],
            'cnae' => ['required', 'string', 'max:255'],
        ];
    }
}
