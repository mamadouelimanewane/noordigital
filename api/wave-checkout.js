import { database, json, uuid } from "../server/http.js";
import { recordWavePayment } from "../server/wave.js";

const checkoutApi = "https://api.wave.com/v1/checkout/sessions";

export async function POST(request) {
  const { WAVE_API_KEY, WAVE_WORKSPACE_ID, NOORMARKET_PUBLIC_URL, WAVE_WEBHOOK_SECRET } = process.env;
  const db = database();
  if (!db || !WAVE_API_KEY || !uuid.test(WAVE_WORKSPACE_ID ?? "") ||
      !NOORMARKET_PUBLIC_URL || !WAVE_WEBHOOK_SECRET) return json({ error: "disabled" }, 503);
  const accessToken = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!accessToken) return json({ error: "auth" }, 401);

  try {
    const { orderId } = await request.json().catch(() => ({}));
    if (typeof orderId !== "string" || !uuid.test(orderId)) return json({ error: "invalid" }, 400);
    const { data: { user }, error: authError } = await db.auth.getUser(accessToken);
    if (authError || !user) return json({ error: "auth" }, 401);

    const { data: checkout, error } = await db.rpc("reserve_wave_checkout", {
      target_order: orderId, actor: user.id, pilot_workspace: WAVE_WORKSPACE_ID,
    });
    if (error || !checkout) return json({ error: "unavailable" }, error?.code === "42501" ? 403 : 409);
    if (checkout.settled_at) return json({ paid: true });

    const headers = { Authorization: `Bearer ${WAVE_API_KEY}`, "Content-Type": "application/json" };
    const callWave = (url, options) => fetch(url, { ...options, headers, signal: AbortSignal.timeout(7000) });
    let session;
    if (checkout.new) {
      const returnUrl = new URL("/paiement-retour", NOORMARKET_PUBLIC_URL).href;
      const response = await callWave(checkoutApi, {
        method: "POST",
        body: JSON.stringify({
          amount: String(checkout.amount_xof), currency: "XOF", client_reference: checkout.request_id,
          success_url: returnUrl, error_url: returnUrl,
        }),
      });
      if (!response.ok) {
        if ([400, 401, 403, 422].includes(response.status)) {
          await db.from("wave_checkouts").delete().eq("request_id", checkout.request_id).is("session_id", null);
        }
        return json({ error: "provider" }, 502);
      }
      session = await response.json();
    } else if (checkout.session_id) {
      const response = await callWave(`${checkoutApi}/${encodeURIComponent(checkout.session_id)}`);
      if (!response.ok) return json({ error: "provider" }, 502);
      session = await response.json();
    } else {
      const response = await callWave(`${checkoutApi}/search?client_reference=${checkout.request_id}`);
      if (!response.ok) return json({ error: "provider" }, 502);
      const { result } = await response.json();
      if (result?.length !== 1) return json({ error: "review" }, 409);
      [session] = result;
    }

    if (session.client_reference !== checkout.request_id || !/^cos-[a-z0-9]+$/i.test(session.id ?? "") ||
        Number(session.amount) !== checkout.amount_xof || session.currency !== "XOF") {
      return json({ error: "review" }, 502);
    }
    if (session.checkout_status === "complete") {
      if (!await recordWavePayment(db, session)) return json({ error: "review" }, 502);
      return json({ paid: true });
    }
    if (session.checkout_status === "expired" && (session.payment_status === "cancelled" || session.payment_status == null)) {
      const retired = await db.from("wave_checkouts").delete().eq("request_id", checkout.request_id).is("settled_at", null);
      return json({ error: retired.error ? "review" : "expired" }, 409);
    }

    const link = new URL(session.wave_launch_url);
    if (link.origin !== "https://pay.wave.com" || !Number.isFinite(Date.parse(session.when_expires))) {
      return json({ error: "review" }, 502);
    }
    const result = await db.from("wave_checkouts").update({
      session_id: session.id, launch_url: link.href, expires_at: session.when_expires,
    }).eq("request_id", checkout.request_id).select("session_id").maybeSingle();
    if (result.error || !result.data) return json({ error: "review" }, 502);
    return json({ ready: true });
  } catch {
    return json({ error: "review" }, 502);
  }
}
