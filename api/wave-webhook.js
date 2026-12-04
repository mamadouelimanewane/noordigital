import { createHmac, timingSafeEqual } from "node:crypto";
import { database, json } from "../server/http.js";
import { recordWavePayment } from "../server/wave.js";

export async function POST(request) {
  const secret = process.env.WAVE_WEBHOOK_SECRET;
  const db = database();
  if (!secret || !db) return json({ error: "disabled" }, 503);

  const signature = request.headers.get("wave-signature") ?? "";
  const parts = signature.split(",").map((part) => part.trim());
  const timestamp = parts.find((part) => /^t=\d{10}$/.test(part))?.slice(2);
  if (!timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return json({}, 401);
  const body = Buffer.from(await request.arrayBuffer());
  const expected = createHmac("sha256", secret).update(timestamp).update(body).digest();
  const valid = parts.some((part) => /^v1=[0-9a-f]{64}$/i.test(part) &&
    timingSafeEqual(expected, Buffer.from(part.slice(3), "hex")));
  if (!valid) return json({}, 401);

  try {
    const event = JSON.parse(body.toString("utf8"));
    if (event.type === "checkout.session.completed" && event.data) await recordWavePayment(db, event.data);
    return json({ received: true });
  } catch {
    return json({ error: "reconciliation" }, 500);
  }
}
