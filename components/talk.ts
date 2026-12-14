export async function talk(url: string, body: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    active?: boolean;
    count?: number;
  };
  return { ok: response.ok, error: data.error || "No se pudo completar.", data };
}
