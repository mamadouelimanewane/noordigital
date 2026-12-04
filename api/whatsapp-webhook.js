import { createHmac, timingSafeEqual } from "node:crypto";
import { database, json, uuid } from "../server/http.js";

export function GET(request) {
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  const query = new URL(request.url).searchParams;
  if (!expected || query.get("hub.mode") !== "subscribe" || query.get("hub.verify_token") !== expected) {
    return json({}, 403);
  }
  return new Response(query.get("hub.challenge") ?? "", { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  const { WHATSAPP_APP_SECRET, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_WORKSPACE_ID } = process.env;
  const db = database();
  if (!db || !WHATSAPP_APP_SECRET || !WHATSAPP_PHONE_NUMBER_ID ||
      !uuid.test(WHATSAPP_WORKSPACE_ID ?? "")) return json({ error: "disabled" }, 503);

  const signature = request.headers.get("x-hub-signature-256");
  if (!/^sha256=[a-f0-9]{64}$/i.test(signature ?? "")) return json({}, 401);
  const bytes = Buffer.from(await request.arrayBuffer());
  const expected = createHmac("sha256", WHATSAPP_APP_SECRET).update(bytes).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature.slice(7), "hex"))) return json({}, 401);

  try {
    const event = JSON.parse(bytes.toString("utf8"));
    if (event.object !== "whatsapp_business_account") return json({ received: true });
    const incoming = [];
    for (const entry of event.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value;
        if (change.field !== "messages" || value?.metadata?.phone_number_id !== WHATSAPP_PHONE_NUMBER_ID) continue;
        for (const message of value.messages ?? []) {
          if (!/^\d{8,15}$/.test(message.from ?? "") || typeof message.id !== "string" || message.id.length > 255) continue;
          const audio = message.type === "audio" && /^\d{1,40}$/.test(message.audio?.id ?? "");
          const text = message.type === "text" && typeof message.text?.body === "string";
          if (!audio && !text) continue;
          const profile = value.contacts?.find((contact) => contact.wa_id === message.from)?.profile?.name;
          incoming.push({
            id: message.id, workspace_id: WHATSAPP_WORKSPACE_ID, phone: "+" + message.from,
            customer: typeof profile === "string" && profile.trim() ? profile.trim().slice(0, 100) : "+" + message.from,
            kind: audio ? "audio" : "text", media_id: audio ? message.audio.id : null,
            body: text ? message.text.body.slice(0, 4000) : null,
          });
        }
      }
    }
    if (incoming.length) {
      const result = await db.from("whatsapp_intake").upsert(incoming, { onConflict: "id", ignoreDuplicates: true });
      if (result.error) return json({ error: "storage" }, 500);
    }
    return json({ received: true });
  } catch {
    return json({}, 500);
  }
}
