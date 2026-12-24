export async function onRequest(context) {
  const token = context.env?.DORAR_API_TOKEN;
  if (!token) {
    return json({ error: "token_missing", message: "Dorar API token is not configured." }, 503);
  }

  const url = new URL(context.request.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (q.length < 2 || q.length > 200) {
    return json({ error: "invalid_request", message: "q must contain 2 to 200 characters." }, 422);
  }

  const upstream = new URL("https://dorar.net/api/v1/hadith/search");
  upstream.searchParams.set("q", q);
  upstream.searchParams.set("limit", String(Math.min(Number(url.searchParams.get("limit") || 5), 10)));
  upstream.searchParams.set("match", "all");
  upstream.searchParams.set("highlight", "1");

  try {
    const response = await fetch(upstream, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json"
      }
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { "content-type": "application/json", "cache-control": "private, max-age=3600" }
    });
  } catch (error) {
    return json({ error: "service_unavailable", message: "Dorar API is temporarily unavailable." }, 503);
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}
