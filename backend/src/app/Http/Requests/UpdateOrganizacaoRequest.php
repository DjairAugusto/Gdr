<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrganizacaoRequest extends FormRequest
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
            'cnpj' => [
                'sometimes', 'required', 'string', 'max:20',
                Rule::unique('organizacoes', 'cnpj')->ignore($this->route('organizacao')),
            ],
            'nome' => ['sometimes', 'required', 'string', 'max:255'],
            'setor' => ['sometimes', 'required', 'string', 'max:255'],
            'porte' => ['sometimes', 'required', 'in:Pequena,Media,Grande'],
            'cnae' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }
}
