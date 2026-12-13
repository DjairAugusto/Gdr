"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { BACKEND_URL } from "@/lib/config";
import { setAccessTokenCookie } from "@/lib/dal";

export type OnboardingPayload = {
  usuario: { name: string; email: string; password: string };
  organizacao: { cnpj: string; nome: string; setor: string; porte: string; cnae: string };
  area: { nome: string };
  dominio: { nome: string; descricao: string };
  equipe: { name: string; email: string; papel: string };
};

/**
 * Envia o onboarding em um único POST (formato exato do StoreOnboardingRequest).
 * Em caso de sucesso, faz o auto-login com as credenciais recém-criadas.
 */
export async function submitOnboarding(
  payload: OnboardingPayload
): Promise<{ ok: boolean; error?: string }> {
  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}/api/onboarding`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      error: "Não foi possível conectar ao backend. Verifique se o serviço está em execução.",
    };
  }

  if (!response.ok) {
    const body: { message?: string } = await response.json().catch(() => ({}));
    return {
      ok: false,
      error: body.message ?? "Não foi possível concluir o onboarding. Tente novamente.",
    };
  }
  const onboardingBody: { equipe_convite?: { mail_mode?: string } } = await response.json().catch(() => ({}));
  const inviteWasLoggedOnly = onboardingBody.equipe_convite?.mail_mode === "log";

  // Auto-login com as credenciais recém-criadas (reuso do fluxo de login).
  let loginResponse: Response;
  try {
    loginResponse = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: payload.usuario.email, password: payload.usuario.password }),
      cache: "no-store",
    });
  } catch {
    redirect("/login?accountCreated=1");
  }

  const loginBody: { access_token?: string } = await loginResponse.json().catch(() => ({}));

  if (loginResponse.ok && loginBody.access_token) {
    await setAccessTokenCookie(loginBody.access_token);
    revalidatePath("/", "layout");
    redirect(inviteWasLoggedOnly ? "/dashboard?teamInvitation=log" : "/dashboard");
  }

  redirect("/login?accountCreated=1");
}