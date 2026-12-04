import { uuid } from "./http.js";

export async function recordWavePayment(db, data) {
  const amount = Number(data.amount);
  if (!uuid.test(data.client_reference ?? "") || data.currency !== "XOF" ||
      data.checkout_status !== "complete" || data.payment_status !== "succeeded" ||
      typeof data.id !== "string" || !data.id.startsWith("cos-") ||
      typeof data.transaction_id !== "string" || data.transaction_id.length > 120 ||
      !Number.isInteger(amount) || amount < 1 || amount > 25000000) return false;
  const result = await db.rpc("settle_wave_checkout", {
    checkout_reference: data.client_reference,
    provider_session: data.id,
    provider_transaction: data.transaction_id,
    provider_amount: amount,
    provider_paid_at: data.when_completed ?? null,
  });
  if (result.error) throw new Error("Wave confirmation requires reconciliation");
  return result.data === true;
}
