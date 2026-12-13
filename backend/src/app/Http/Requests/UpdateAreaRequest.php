<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAreaRequest extends FormRequest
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
            'organizacao_id' => ['sometimes', 'required', 'integer', 'exists:organizacoes,id'],
            'user_id' => ['sometimes', 'required', 'integer', 'exists:users,id'],
            'nome' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }
}
