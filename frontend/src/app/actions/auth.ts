"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  AUTH_DISABLED,
  BACKEND_URL,
} from "@/lib/config";
import { apiAction, deleteAccessTokenCookie, getAccessToken, setAccessTokenCookie, type ApiActionResult } from "@/lib/dal";

type LoginResult = {
  ok: boolean;
  error?: string;
};

export async function loginAction(formData: FormData): Promise<LoginResult> {
  if (AUTH_DISABLED) {
    return { ok: false, error: "O login está temporariamente desativado para testes do frontend." };
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, error: "Informe seu e-mail e senha." };
  }

  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      error: "Não foi possível conectar ao backend. Verifique se o serviço está em execução.",
    };
  }

  const body: { access_token?: string; message?: string } = await response
    .json()
    .catch(() => ({}));

  if (!response.ok || !body.access_token) {
    return {
      ok: false,
      error: body.message ?? "Não foi possível entrar. Tente novamente.",
    };
  }

  await setAccessTokenCookie(body.access_token);

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function acceptInvitationAction(data: {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<ApiActionResult<{ message: string }>> {
  return apiAction<{ message: string }>("/auth/invitations/accept", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function logoutAction(): Promise<void> {
  const token = await getAccessToken();

  if (token) {
    await fetch(`${BACKEND_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    }).catch(() => undefined);
  }

  await deleteAccessTokenCookie();

  revalidatePath("/", "layout");
  redirect("/login");
}