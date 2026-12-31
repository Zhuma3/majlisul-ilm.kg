// Lets the iPhone app (Capacitor) read the search API. The site itself is same-origin and does not need this.
const APP_ORIGIN = "capacitor://majlisul-ilm.kg";

export async function onRequest(context) {
  const response = await context.next();
  if (context.request.headers.get("Origin") !== APP_ORIGIN) return response;
  const copy = new Response(response.body, response);
  copy.headers.set("Access-Control-Allow-Origin", APP_ORIGIN);
  copy.headers.append("Vary", "Origin");
  return copy;
}
