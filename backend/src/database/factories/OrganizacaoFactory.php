<?php

namespace Database\Factories;

use App\Models\Organizacao;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Organizacao>
 */
class OrganizacaoFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'cnpj' => fake()->unique()->numerify('##############'),
            'nome' => fake()->company(),
            'setor' => fake()->randomElement([
                'Agricultura e Pecuária',
                'Indústria',
                'Comércio e Serviços',
                'Tecnologia da Informação',
                'Finanças e Seguros',
                'Saúde',
                'Educação',
                'Setor Público',
            ]),
            'porte' => fake()->randomElement(['Pequena', 'Media', 'Grande']),
            'cnae' => fake()->unique()->numerify('#######'),
        ];
    }
}