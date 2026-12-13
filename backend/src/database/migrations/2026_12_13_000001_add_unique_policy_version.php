<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $duplicates = DB::table('politica_versoes')
            ->select(['politica_id', 'versao'])
            ->groupBy('politica_id', 'versao')
            ->havingRaw('COUNT(*) > 1')
            ->get();

        foreach ($duplicates as $duplicate) {
            $keepId = DB::table('politica_versoes')
                ->where('politica_id', $duplicate->politica_id)
                ->where('versao', $duplicate->versao)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->value('id');

            DB::table('politica_versoes')
                ->where('politica_id', $duplicate->politica_id)
                ->where('versao', $duplicate->versao)
                ->where('id', '<>', $keepId)
                ->delete();
        }

        Schema::table('politica_versoes', function (Blueprint $table): void {
            $table->unique(['politica_id', 'versao'], 'politica_versoes_policy_version_unique');
        });
    }

    public function down(): void
    {
        Schema::table('politica_versoes', function (Blueprint $table): void {
            $table->dropUnique('politica_versoes_policy_version_unique');
        });
    }
};
