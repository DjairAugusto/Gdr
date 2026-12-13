<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const DIMENSIONS = [
        ['Governança de Dados', 'Existem papéis, comitê e responsabilidades formais de governança nesta área?'],
        ['Arquitetura de Dados', 'A arquitetura de dados está documentada, evolui de forma controlada e atende aos objetivos da área?'],
        ['Modelagem e Design', 'Os dados são modelados de forma consistente para os principais processos da área?'],
        ['Armazenamento e Operações', 'Os dados são armazenados e operados com disponibilidade, desempenho e rastreabilidade?'],
        ['Segurança de Dados', 'Os dados possuem controles de acesso, proteção e monitoramento adequados?'],
        ['Integração e Interoperabilidade', 'As integrações seguem padrões que preservam a qualidade e o significado dos dados?'],
        ['Dados Mestres e Referência', 'Os dados mestres e de referência possuem definições, responsáveis e regras claras?'],
        ['BI e Data Warehouse', 'As informações analíticas são confiáveis, acessíveis e alinhadas às necessidades do negócio?'],
        ['Metadados', 'Os ativos possuem metadados suficientes para serem encontrados e compreendidos?'],
        ['Qualidade de Dados', 'A qualidade dos dados é medida, acompanhada e tratada continuamente?'],
        ['Letramento em Dados', 'As pessoas possuem conhecimento para usar dados com responsabilidade e autonomia?'],
    ];

    public function up(): void
    {
        $now = now();

        foreach (DB::table('organizacoes')->pluck('id') as $organizacaoId) {
            foreach (self::DIMENSIONS as [$nome, $pergunta]) {
                $exists = DB::table('dimensoes')
                    ->where('organizacao_id', $organizacaoId)
                    ->where('nome', $nome)
                    ->exists();

                if (! $exists) {
                    DB::table('dimensoes')->insert([
                        'organizacao_id' => $organizacaoId,
                        'nome' => $nome,
                        'pergunta' => $pergunta,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
    }
};
