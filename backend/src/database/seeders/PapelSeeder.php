<?php

namespace Database\Seeders;

use App\Models\Papel;
use Illuminate\Database\Seeder;

class PapelSeeder extends Seeder
{
    /**
     * Papéis padrão do sistema.
     */
    public function run(): void
    {
        $papeis = [
            'CDO / Comitê de Governança',
            'Data Owner / Data Steward',
            'DPO / Compliance',
            'Engenharia/Ciência de Dados',
            'Qualidade/TI',
            'Auditoria',
            'Visitante',
        ];

        foreach ($papeis as $nome) {
            Papel::firstOrCreate(['nome' => $nome]);
        }
    }
}
