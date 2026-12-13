import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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
};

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

export async function getSessionUser(): Promise<SessionUser | null> {
  if (AUTH_DISABLED) {
    return {
      id: 0,
      name: "Helena Prado",
      email: "desativado@frontend.local",
      papel: { id: 0, nome: "CDO / Gestor Executivo" },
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