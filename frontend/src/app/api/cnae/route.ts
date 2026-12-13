import { NextResponse, type NextRequest } from "next/server";

import type { Cnae } from "@/lib/types";

const IBGE_CNAE_CLASSES_URL = "https://servicodados.ibge.gov.br/api/v2/cnae/classes";

type CnaeIbge = {
  id: string;
  descricao: string;
};

export async function GET(_request: NextRequest): Promise<NextResponse> {
  try {
    const response = await fetch(IBGE_CNAE_CLASSES_URL, {
      headers: { Accept: "application/json" },
      // O catálogo de CNAE muda raramente; cache de 24h evita sobrecarregar a API do IBGE.
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      throw new Error(`IBGE respondeu com status ${response.status}.`);
    }

    const dados: CnaeIbge[] = await response.json();

    const cnaes: Cnae[] = dados
      .map((item) => ({ id: item.id, descricao: item.descricao }))
      .sort((a, b) => a.id.localeCompare(b.id));

    return NextResponse.json(cnaes);
  } catch {
    return NextResponse.json(
      { error: "Não foi possível carregar a lista de CNAE do IBGE." },
      { status: 502 },
    );
  }
}