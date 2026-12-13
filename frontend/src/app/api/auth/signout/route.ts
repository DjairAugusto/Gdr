import { NextResponse, type NextRequest } from "next/server";

import { deleteAccessTokenCookie } from "@/lib/dal";

export async function GET(request: NextRequest): Promise<NextResponse> {
  await deleteAccessTokenCookie();

  const url = new URL("/login", request.url);
  return NextResponse.redirect(url);
}