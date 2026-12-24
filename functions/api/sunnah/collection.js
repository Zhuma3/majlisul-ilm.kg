export async function onRequest(context) {
  const token = context.env?.SUNNAH_API_KEY;
  if (!token) {
    return json({ error: "token_missing", message: "Sunnah.com API key is not configured." }, 503);
  }

  const url = new URL(context.request.url);
  const collection = (url.searchParams.get("collection") || "").trim();
  const number = (url.searchParams.get("number") || "").trim();
  if (!/^[a-z0-9_-]+$/i.test(collection) || !/^[A-Za-z0-9,.-]+$/.test(number)) {
    return json({ error: "invalid_request", message: "A valid collection name and hadith number are required." }, 422);
  }

  const upstream = `https://api.sunnah.com/v1/collections/${encodeURIComponent(collection)}/hadiths/${encodeURIComponent(number)}`;
  try {
    const response = await fetch(upstream, {
      headers: {
        "X-API-Key": token,
        "Accept": "application/json"
      }
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: { "content-type": "application/json", "cache-control": "private, max-age=3600" }
    });
  } catch (error) {
    return json({ error: "service_unavailable", message: "Sunnah.com API is temporarily unavailable." }, 503);
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}
