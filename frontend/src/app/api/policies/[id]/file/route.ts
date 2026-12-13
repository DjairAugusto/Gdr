import { BACKEND_URL } from "@/lib/config";
import { getAccessToken } from "@/lib/dal";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ message: "Identificador de política inválido." }, { status: 400 });
  }

  const token = await getAccessToken();
  if (!token) {
    return Response.json({ message: "Autenticação necessária." }, { status: 401 });
  }

  const response = await fetch(`${BACKEND_URL}/api/policies/${id}/file`, {
    headers: {
      Accept: "application/octet-stream",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  const headers = new Headers();
  const contentType = response.headers.get("content-type");
  const contentDisposition = response.headers.get("content-disposition");
  if (contentType) headers.set("Content-Type", contentType);
  if (contentDisposition) headers.set("Content-Disposition", contentDisposition);

  return new Response(response.body, { status: response.status, headers });
}
