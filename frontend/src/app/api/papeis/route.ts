import { NextResponse, type NextRequest } from "next/server";

import { BACKEND_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest): Promise<NextResponse> {
  const response = await fetch(`${BACKEND_URL}/api/papeis`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  const body = await response.json();
  return NextResponse.json(body, { status: response.status });
}