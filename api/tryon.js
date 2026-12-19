// FitCheck for Shops — server-side Clothsy AI try-on proxy.
// The API key lives only in the CLOTHSY_API_KEY environment variable and
// never reaches the browser (per Clothsy docs: call from your server only).
const BASE = "https://api.clothsyai.fabricvton.com/api/v1";

function json(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  const key = process.env.CLOTHSY_API_KEY;

  // Poll an existing try-on: GET /api/tryon?id=<tryon id>
  if (req.method === "GET") {
    if (!key) return json(res, 200, { demo: true, status: "success" });
    const id = String(req.query.id || "");
    if (!id) return json(res, 400, { error: "Missing try-on id", code: "MISSING_ID" });
    const r = await fetch(`${BASE}/tryons/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const data = await r.json().catch(() => ({}));
    return json(res, r.status, data);
  }

  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });

  const { photoDataUrl, garmentPath, title, consent } = req.body || {};
  if (consent !== true) {
    return json(res, 403, { error: "Consent is required", code: "CONSENT_REQUIRED" });
  }
  if (!photoDataUrl || !garmentPath) {
    return json(res, 400, { error: "photoDataUrl and garmentPath are required" });
  }

  // No key configured yet: honest demo mode so judges can explore the full
  // flow without burning the team's 100 hackathon try-ons.
  if (!key) {
    return json(res, 200, {
      demo: true,
      status: "success",
      message: "Demo mode: set CLOTHSY_API_KEY on the server for real AI try-ons.",
    });
  }

  try {
    // 1) Upload the shopper photo (free, id valid 24h, reusable).
    const match = /^data:(image\/(?:jpeg|png));base64,(.+)$/.exec(photoDataUrl);
    if (!match) return json(res, 400, { error: "Photo must be JPEG or PNG", code: "UNSUPPORTED_IMAGE" });
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > 4 * 1024 * 1024) {
      return json(res, 413, { error: "Photo larger than 4 MB", code: "IMAGE_TOO_LARGE" });
    }
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: match[1] }), "shopper.jpg");
    const up = await fetch(`${BASE}/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    });
    const upData = await up.json().catch(() => ({}));
    if (!up.ok) return json(res, up.status, upData);

    // 2) Start the try-on (async; the browser polls GET /api/tryon?id=...).
    const origin = `https://${req.headers.host}`;
    const start = await fetch(`${BASE}/tryons`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        personImageId: upData.id,
        garmentImageUrl: `${origin}${garmentPath}`,
        title: String(title || "").slice(0, 120),
        consent: true,
      }),
    });
    const startData = await start.json().catch(() => ({}));
    return json(res, start.status, startData);
  } catch (err) {
    return json(res, 502, { error: "Try-on service unreachable", code: "START_FAILED" });
  }
}
