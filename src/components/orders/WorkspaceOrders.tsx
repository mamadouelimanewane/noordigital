import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/FormControls";

type Receipt = {
  id: string;
  amount_xof: number;
  method: "cash" | "external_transfer";
  reference: string;
  created_at: string;
};
type Stage = "draft" | "confirmed" | "ready" | "delivered";
type Order = {
  id: string;
  customer: string;
  phone: string;
  items: string;
  address: string;
  total_xof: number;
  stage: Stage;
  order_receipts: Receipt[];
};
const stages = { draft: "Brouillon", confirmed: "Confirmée", ready: "Prête", delivered: "Livrée" };
const actions = { draft: "Confirmer", confirmed: "Marquer prête", ready: "Marquer livrée" };
const money = new Intl.NumberFormat("fr-SN");
const paid = (order: Order) => order.order_receipts.reduce((sum, receipt) => sum + receipt.amount_xof, 0);
const initialOrder = { customer: "", phone: "", items: "", address: "", total: "" };

function nextAction(order: Order) {
  if (order.stage === "draft") return "Valider le brouillon avec le client";
  if (order.stage === "confirmed" && !order.address) return "Compléter l’adresse de livraison";
  if (order.stage === "delivered") return paid(order) < order.total_xof ? "Rapprocher le solde livré" : null;
  return order.stage === "ready" ? "Organiser la remise" :
    paid(order) < order.total_xof ? "Vérifier le paiement ou convenir du paiement à la livraison" : "Préparer la commande";
}

export function WorkspaceOrders({ client, workspaceId }: { client: SupabaseClient; workspaceId: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [onlyFollowUps, setOnlyFollowUps] = useState(false);
  const [form, setForm] = useState(initialOrder);
  const [draftId, setDraftId] = useState(() => crypto.randomUUID());
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    void client.from("orders")
      .select("id,customer,phone,items,address,total_xof,stage,order_receipts(id,amount_xof,method,reference,created_at)")
      .eq("workspace_id", workspaceId).order("created_at", { ascending: false })
      .abortSignal(controller.signal).returns<Order[]>()
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure) setLoadError(true);
        else setOrders(data ?? []);
      });
    return () => controller.abort();
  }, [client, workspaceId, revision]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const phone = form.phone.replace(/[\s()-]/g, "");
    const normalizedPhone = /^\d{9}$/.test(phone) ? `+221${phone}` : phone;
    try {
      const { error: failure } = await client.from("orders").insert({
        id: draftId, workspace_id: workspaceId, customer: form.customer.trim(),
        phone: normalizedPhone, items: form.items.trim(), address: form.address.trim(),
        total_xof: Number(form.total),
      });
      if (failure && failure.code !== "23505") {
        setError("Création impossible. Vérifiez les champs et le numéro de téléphone.");
        return;
      }
      setForm(initialOrder);
      setDraftId(crypto.randomUUID());
      setRevision((value) => value + 1);
    } catch {
      setError("Connexion interrompue. Réessayez avec les mêmes données.");
    } finally {
      setBusy(false);
    }
  }

  const received = orders?.reduce((sum, order) => sum + paid(order), 0) ?? 0;
  const outstanding = orders?.reduce((sum, order) =>
    sum + (order.stage === "draft" ? 0 : order.total_xof - paid(order)), 0) ?? 0;

  return (
    <section className="space-y-5 rounded-lg border p-4">
      <h2 className="text-xl font-bold">Commandes</h2>
      <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
        {([
          ["customer", "Nom du client", "text", 100, true],
          ["phone", "Téléphone (+221)", "tel", 24, true],
          ["address", "Adresse de livraison", "text", 500, false],
          ["total", "Total (FCFA)", "number", undefined, true],
        ] as const).map(([key, label, type, maxLength, required]) => (
          <label key={key} className="grid gap-1 text-sm">
            {label}
            <TextField type={type} required={required} maxLength={maxLength}
              min={type === "number" ? 1 : undefined} max={type === "number" ? 25000000 : undefined}
              value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
          </label>
        ))}
        <label className="grid gap-1 text-sm sm:col-span-2">
          Articles et quantités
          <TextAreaField required maxLength={1000} value={form.items}
            onChange={(event) => setForm({ ...form, items: event.target.value })} />
        </label>
        <Button disabled={busy} type="submit">Créer le brouillon</Button>
      </form>
      {error && <p role="alert" className="text-sm">{error}</p>}
      {loadError && (
        <div role="alert" className="space-x-2 text-sm">
          <span>Impossible de charger les commandes.</span>
          <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>Réessayer</Button>
        </div>
      )}
      {orders && (
        <>
          <div className="grid gap-2 rounded-md bg-muted p-3 text-sm sm:grid-cols-2">
            <p>Reçus saisis <strong>{money.format(received)} FCFA</strong></p>
            <p>Solde à encaisser <strong>{money.format(outstanding)} FCFA</strong></p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyFollowUps} onChange={(event) => setOnlyFollowUps(event.target.checked)} />
            Commandes à suivre uniquement
          </label>
          {!orders.some((order) => !onlyFollowUps || nextAction(order)) && <p>Aucune commande dans cette vue.</p>}
          {orders.filter((order) => !onlyFollowUps || nextAction(order)).map((order) => (
            <OrderCard key={order.id} order={order} client={client} refresh={() => setRevision((value) => value + 1)} />
          ))}
        </>
      )}
      {orders === null && !loadError && <p role="status">Chargement des commandes…</p>}
    </section>
  );
}

function OrderCard({ order, client, refresh }: { order: Order; client: SupabaseClient; refresh: () => void }) {
  const [address, setAddress] = useState(order.address);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [method, setMethod] = useState<Receipt["method"]>("cash");
  const [receiptId, setReceiptId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remaining = order.total_xof - paid(order);
  const followUp = nextAction(order);
  const summary = `Bonjour ${order.customer}, voici le récapitulatif de votre commande :\n${order.items}\nTotal : ${money.format(order.total_xof)} FCFA${order.address ? `\nLivraison : ${order.address}` : ""}`;
  const whatsappUrl = `https://wa.me/${order.phone.slice(1)}?text=${encodeURIComponent(summary)}`;

  async function mutate(operation: "advance_order" | "set_order_address" | "record_order_receipt",
    parameters: Record<string, unknown>, message: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { error: failure } = await client.rpc(operation, { target_order: order.id, ...parameters });
      if (failure) setError(message);
      else if (operation === "record_order_receipt") {
        setAmount("");
        setReference("");
        setReceiptId(crypto.randomUUID());
      }
      refresh();
    } catch {
      setError("Connexion interrompue. Réessayez avec les mêmes données.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="space-y-3 rounded-md border p-3">
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="break-all font-semibold">{order.customer}</h3>
        <span className="text-sm">{stages[order.stage]} · {money.format(order.total_xof)} FCFA</span>
      </div>
      <p className="whitespace-pre-wrap break-words text-sm">{order.items}</p>
      {order.address && <p className="break-words text-sm">Livraison : {order.address}</p>}
      {followUp && <p className="text-sm font-medium">{followUp}</p>}
      <p className="text-sm">Reçus saisis : {money.format(paid(order))} FCFA · Solde : {money.format(remaining)} FCFA</p>
      {order.stage !== "delivered" && (
        <Button disabled={busy || (order.stage === "confirmed" && !order.address)} variant="outline"
          onClick={() => void mutate("advance_order", { expected_stage: order.stage }, "Étape non modifiée. Vérifiez l’état de la commande.")}>
          {actions[order.stage]}
        </Button>
      )}
      {order.stage !== "draft" && (
        <a className="ml-2 text-sm underline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Ouvrir le récapitulatif dans WhatsApp</a>
      )}
      {(order.stage === "draft" || order.stage === "confirmed") && (
        <form className="flex items-end gap-2" onSubmit={(event) => {
          event.preventDefault();
          void mutate("set_order_address", { new_address: address }, "Adresse non modifiée.");
        }}>
          <label className="grow text-sm">Adresse de livraison
            <TextField value={address} maxLength={500} onChange={(event) => setAddress(event.target.value)} />
          </label>
          <Button type="submit" disabled={busy || address.trim() === order.address} variant="outline">Enregistrer</Button>
        </form>
      )}
      {order.stage !== "draft" && remaining > 0 && (
        <form className="grid gap-2 rounded-md bg-muted p-2 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          void mutate("record_order_receipt", {
            receipt_id: receiptId, amount: Number(amount), payment_method: method, payment_reference: reference,
          }, "Encaissement non enregistré. Vérifiez le solde et la référence.");
        }}>
          <label className="text-sm">Montant reçu (FCFA)
            <TextField type="number" min={1} max={remaining} required value={amount}
              onChange={(event) => setAmount(event.target.value)} />
          </label>
          <label className="text-sm">Mode
            <select className="block h-10 w-full rounded-md border bg-background px-2" value={method}
              onChange={(event) => setMethod(event.target.value === "cash" ? "cash" : "external_transfer")}>
              <option value="cash">Espèces remises</option>
              <option value="external_transfer">Transfert vérifié manuellement</option>
            </select>
          </label>
          <label className="text-sm">Référence ou justificatif
            <TextField required maxLength={120} value={reference} onChange={(event) => setReference(event.target.value)} />
          </label>
          <Button className="self-end" disabled={busy || !reference.trim()} type="submit">Saisir l’encaissement</Button>
        </form>
      )}
      {order.order_receipts.length > 0 && (
        <ul className="space-y-1 text-sm text-muted-foreground">
          {order.order_receipts.map((receipt) => (
            <li key={receipt.id} className="break-words">
              {money.format(receipt.amount_xof)} FCFA · {receipt.method === "cash" ? "Espèces" : "Transfert"} · {receipt.reference}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </article>
  );
}
