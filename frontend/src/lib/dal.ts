import "server-only";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { PERMISSIONS, hasPermission, type Permission } from "@/lib/permissions";
import {
  ACCESS_TOKEN_COOKIE,
  AUTH_DISABLED,
  BACKEND_URL,
} from "@/lib/config";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  papel: { id: number; nome: string };
  organizacao: { id: number; nome: string } | null;
  permissions: Permission[];
};

export type ApiActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function setAccessTokenCookie(token: string): Promise<void> {
  (await cookies()).set(ACCESS_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function deleteAccessTokenCookie(): Promise<void> {
  (await cookies()).delete(ACCESS_TOKEN_COOKIE);
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getAccessToken();
  const headers = new Headers(init?.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  headers.set("Accept", "application/json");
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BACKEND_URL}/api${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/api/auth/signout");
  }

  if (!response.ok) {
    throw new Error(`Backend respondeu com status ${response.status}.`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function apiAction<T>(path: string, init?: RequestInit): Promise<ApiActionResult<T>> {
  const token = await getAccessToken();
  const headers = new Headers(init?.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  headers.set("Accept", "application/json");
  if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}/api${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Não foi possível conectar ao backend. Verifique a conexão e tente novamente.",
    };
  }

  const text = await response.text();
  let body: { message?: string; errors?: Record<string, string[]> } = {};
  if (text) {
    try {
      body = JSON.parse(text) as { message?: string; errors?: Record<string, string[]> };
    } catch {
      return {
        ok: false,
        status: response.status,
        error: `Backend respondeu com conteúdo inválido (status ${response.status}).`,
      };
    }
  }

  if (!response.ok) {
    const validationMessage = body.errors
      ? Object.values(body.errors).flat()[0]
      : undefined;

    return {
      ok: false,
      status: response.status,
      error: validationMessage ?? body.message ?? `Backend respondeu com status ${response.status}.`,
    };
  }

  return {
    ok: true,
    data: (text ? body : undefined) as T,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (AUTH_DISABLED) {
    return {
      id: 0,
      name: "Helena Prado",
      email: "desativado@frontend.local",
      papel: { id: 0, nome: "CDO / Gestor Executivo" },
      organizacao: { id: 0, nome: "Companhia Brasileira de Locação" },
      permissions: Object.values(PERMISSIONS),
    };
  }

  const token = await getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const { user } = await api<{ user: SessionUser }>("/auth/me");
    return user;
  } catch {
    return null;
  }
}

export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await requireSessionUser();

  if (!hasPermission(user.permissions, permission)) {
    notFound();
  }

  return user;
}