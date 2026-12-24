export async function onRequest(context) {
  const url = new URL(context.request.url);
  const key = (url.searchParams.get("key") || "").trim();
  if (!/^[1-9]\d*:[1-9]\d*$/.test(key)) {
    return json({ error: "invalid_request", message: "key must use Surah:Ayah format" }, 422);
  }

  const translation = url.searchParams.get("translation") || "78";
  const tafsir = url.searchParams.get("tafsir") || "16";
  const reciter = url.searchParams.get("reciter") || "1";

  const hasOAuth = context.env?.QF_CLIENT_ID && context.env?.QF_CLIENT_SECRET;
  if (!hasOAuth) {
    return getPublicAyahFallback(key, translation, tafsir, reciter);
  }

  try {
    const environment = context.env.QF_ENV === "prelive" ? "prelive" : "production";
    const gateway = environment === "prelive"
      ? "https://apis-prelive.quran.foundation"
      : "https://apis.quran.foundation";
    const oauth = environment === "prelive"
      ? "https://prelive-oauth2.quran.foundation"
      : "https://oauth2.quran.foundation";
    const scopes = "content.quran.read content.translations.read content.tafsirs.read content.audio.read";
    const accessToken = await getQuranToken(context, oauth, scopes);
    const headers = {
      "x-auth-token": accessToken,
      "x-client-id": context.env.QF_CLIENT_ID,
      "accept": "application/json"
    };

    const [verseResponse, tafsirResponse, audioResponse] = await Promise.all([
      fetch(`${gateway}/content/api/v4/verses/by_key/${encodeURIComponent(key)}?language=ar&translations=${encodeURIComponent(translation)}&fields=text_uthmani`, { headers }),
      fetch(`${gateway}/content/api/v4/tafsirs/${encodeURIComponent(tafsir)}/by_ayah/${encodeURIComponent(key)}`, { headers }),
      fetch(`${gateway}/content/api/v4/recitations/${encodeURIComponent(reciter)}/by_ayah/${encodeURIComponent(key)}`, { headers })
    ]);

    if (!verseResponse.ok) {
      return proxyError(verseResponse);
    }
    const versePayload = await verseResponse.json();
    const tafsirPayload = tafsirResponse.ok ? await tafsirResponse.json() : null;
    const audioPayload = audioResponse.ok ? await audioResponse.json() : null;
    const relativeAudio = audioPayload?.audio_files?.[0]?.url;
    const audioFullUrl = relativeAudio ? `https://audio.qurancdn.com/${relativeAudio}` : null;
    return json({ verse: versePayload.verse, tafsir: tafsirPayload?.tafsir || null, audioUrl: audioFullUrl }, 200);
  } catch (error) {
    return json({ error: "service_unavailable", message: "Quran Foundation API is temporarily unavailable." }, 503);
  }
}

let quranTokenCache = null;

async function getQuranToken(context, oauthBase, scopes) {
  if (quranTokenCache && quranTokenCache.expiresAt > Date.now() + 60000) {
    return quranTokenCache.accessToken;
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
      scope: scopes
    })
  });
  if (!response.ok) {
    throw new Error("Unable to obtain Quran Foundation access token.");
  }
  const payload = await response.json();
  quranTokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + (Number(payload.expires_in || 3600) * 1000)
  };
  return payload.access_token;
}

async function getPublicAyahFallback(key, translation, tafsir, reciter) {

  const verseUrl = new URL(`https://api.quran.com/api/v4/verses/by_key/${encodeURIComponent(key)}`);
  verseUrl.searchParams.set("language", "ar");
  verseUrl.searchParams.set("words", "false");
  verseUrl.searchParams.set("translations", translation);
  verseUrl.searchParams.set("fields", "text_uthmani");

  const tafsirUrl = `https://api.quran.com/api/v4/tafsirs/${encodeURIComponent(tafsir)}/by_ayah/${encodeURIComponent(key)}`;
  const audioUrl = `https://api.quran.com/api/v4/recitations/${encodeURIComponent(reciter)}/by_ayah/${encodeURIComponent(key)}`;

  const [verseResponse, tafsirResponse, audioResponse] = await Promise.all([
    fetch(verseUrl),
    fetch(tafsirUrl),
    fetch(audioUrl)
  ]);

  if (!verseResponse.ok) {
    const body = await verseResponse.text();
    return new Response(body, { status: verseResponse.status, headers: { "content-type": "application/json" } });
  }

  const versePayload = await verseResponse.json();
  let tafsirPayload = null;
  if (tafsirResponse.ok) tafsirPayload = await tafsirResponse.json();

  let audioPayload = null;
  if (audioResponse.ok) audioPayload = await audioResponse.json();
  const firstAudio = audioPayload?.audio_files?.[0]?.url;
  const audioFullUrl = firstAudio
    ? `https://audio.qurancdn.com/${firstAudio}`
    : null;

  return json({
    verse: versePayload.verse,
    tafsir: tafsirPayload?.tafsir || null,
    audioUrl: audioFullUrl
  }, 200);
}

async function proxyError(response) {
  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: { "content-type": "application/json" }
  });
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "public, max-age=300" }
  });
}
