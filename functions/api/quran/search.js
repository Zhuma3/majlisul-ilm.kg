export async function onRequest(context) {
  const url = new URL(context.request.url);
  const query = (url.searchParams.get("q") || "").trim();
  if (query.length < 1) return json({ error: "invalid_request", message: "q is required" }, 422);

  const hasOAuth = context.env?.QF_CLIENT_ID && context.env?.QF_CLIENT_SECRET;
  if (hasOAuth) {
    try {
      const environment = context.env.QF_ENV === "prelive" ? "prelive" : "production";
      const gateway = environment === "prelive"
        ? "https://apis-prelive.quran.foundation"
        : "https://apis.quran.foundation";
      const oauth = environment === "prelive"
        ? "https://prelive-oauth2.quran.foundation"
        : "https://oauth2.quran.foundation";
      const accessToken = await getSearchToken(context, oauth);
      const upstream = new URL(`${gateway}/search/api/v1/search`);
      upstream.searchParams.set("q", query);
      upstream.searchParams.set("mode", "advanced");
      upstream.searchParams.set("size", String(Math.min(Number(url.searchParams.get("size") || 10), 20)));
      upstream.searchParams.set("page", String(Math.min(Math.max(Number(url.searchParams.get("page") || 1), 1), 20)));
      upstream.searchParams.set("translation_ids", "78");
      upstream.searchParams.set("get_text", "1");
      const response = await fetch(upstream, {
        headers: {
          "x-auth-token": accessToken,
          "x-client-id": context.env.QF_CLIENT_ID,
          "accept": "application/json"
        }
      });
      const body = await response.text();
      return new Response(body, {
        status: response.status,
        headers: { "content-type": "application/json", "cache-control": "public, max-age=300" }
      });
    } catch (error) {
      return json({ error: "service_unavailable", message: "Quran Foundation search is temporarily unavailable." }, 503);
    }
  }

  const upstream = new URL("https://api.quran.com/api/v4/search");
  upstream.searchParams.set("q", query);
  upstream.searchParams.set("size", String(Math.min(Number(url.searchParams.get("size") || 10), 20)));
  upstream.searchParams.set("page", String(Math.min(Math.max(Number(url.searchParams.get("page") || 1), 1), 20)));

  const response = await fetch(upstream);
  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: {
      "content-type": "application/json",
      "cache-control": "public, max-age=300"
    }
  });
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}

let searchTokenCache = null;

async function getSearchToken(context, oauthBase) {
  if (searchTokenCache && searchTokenCache.expiresAt > Date.now() + 60000) {
    return searchTokenCache.accessToken;
  }
  const basic = btoa(`${context.env.QF_CLIENT_ID}:${context.env.QF_CLIENT_SECRET}`);
  const response = await fetch(`${oauthBase}/oauth2/token`, {
    method: "POST",
    headers: {
      "authorization": `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: context.env.QF_SEARCH_SCOPE || "search"
    })
  });
  if (!response.ok) throw new Error("Unable to obtain Quran Foundation search token.");
  const payload = await response.json();
  searchTokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + (Number(payload.expires_in || 3600) * 1000)
  };
  return payload.access_token;
}
