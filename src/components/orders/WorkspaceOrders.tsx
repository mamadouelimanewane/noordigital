import { CashClose } from "@/components/orders/CashClose";
import { OrderRevision } from "@/components/orders/OrderRevision";
import { WhatsAppIntake, WorkspaceCatalog, type ReviewedMessage } from "./WhatsAppIntake";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/FormControls";

type Receipt = {
  id: string;
  amount_xof: number;
  method: "cash" | "external_transfer" | "wave";
  reference: string;
  created_at: string;
};
type Delivery = { cash_collected_xof: number; cash_handed_over_at: string | null; courier_name: string | null };
type OrderRequest = { id: string; kind: "address" | "change" | "help"; message: string; resolved_at: string | null };
const receiptLabels = { cash: "Espèces", external_transfer: "Transfert vérifié manuellement", wave: "Wave confirmé" };
const requestLabels = { address: "Adresse ou repère", change: "Changement ou échange", help: "Demande d’aide" };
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
  order_deliveries: Delivery | null;
  order_requests: OrderRequest[];
  assigned_to: string | null;
  wave_checkouts: { expires_at: string | null; settled_at: string | null } | null;
  order_revisions: { id: string; before_total_xof: number; after_total_xof: number; created_at: string }[];
  created_at: string;
  stage_changed_at: string | null;
};
const stages = { draft: "Brouillon", confirmed: "Confirmée", ready: "Prête", delivered: "Livrée" };
const actions = { draft: "Confirmer", confirmed: "Marquer prête", ready: "Marquer livrée" };
const money = new Intl.NumberFormat("fr-SN");
const paid = (order: Order) => order.order_receipts.reduce((sum, receipt) => sum + receipt.amount_xof, 0);
const initialOrder = { customer: "", phone: "", items: "", address: "", total: "" };

const cashPending = (order: Order) => order.order_deliveries?.cash_handed_over_at ? 0 :
  order.order_deliveries?.cash_collected_xof ?? 0;
const openRequests = (order: Order) => order.order_requests.filter((request) => !request.resolved_at);

function nextAction(order: Order) {
  if (cashPending(order)) return "Confirmer la remise des espèces à la caisse";
  if (openRequests(order).length) return "Traiter la demande de la cliente ou du client";
  if (order.wave_checkouts && !order.wave_checkouts.settled_at) {
    return order.wave_checkouts.expires_at && Date.parse(order.wave_checkouts.expires_at) > Date.now() ?
      "Vérifier la confirmation Wave" : "Contrôler la session Wave avant un autre encaissement";
  }
  if (order.stage === "draft") return "Valider le brouillon avec le client";
  if (order.stage === "confirmed" && !order.address) return "Compléter l’adresse de livraison";
  if (order.stage === "delivered") return paid(order) < order.total_xof ? "Rapprocher le solde livré" : null;
  return order.stage === "ready" ? "Organiser la remise" :
    paid(order) < order.total_xof ? "Vérifier le paiement ou convenir du paiement à la livraison" : "Préparer la commande";
}

export function WorkspaceOrders({ client, workspaceId, userId, canCloseCash }: {
  client: SupabaseClient;
  workspaceId: string;
  userId: string;
  canCloseCash: boolean;
}) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [view, setView] = useState<"today" | "orders" | "cash">("today");
  const [form, setForm] = useState(initialOrder);
  const [messageId, setMessageId] = useState<string | null>(null);
  const [draftId, setDraftId] = useState(() => crypto.randomUUID());
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    void client.from("orders")
      .select("id,customer,phone,items,address,total_xof,stage,created_at,stage_changed_at,assigned_to,order_receipts(id,amount_xof,method,reference,created_at),order_requests(id,kind,message,resolved_at),order_deliveries(cash_collected_xof,cash_handed_over_at,courier_name),wave_checkouts(expires_at,settled_at),order_revisions(id,before_total_xof,after_total_xof,created_at)")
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
      const { error: failure } = messageId ? await client.rpc("create_order_from_message", {
        message_id: messageId, draft_order_id: draftId, reviewed_customer: form.customer.trim(),
        reviewed_items: form.items.trim(), reviewed_address: form.address.trim(), reviewed_total: Number(form.total),
      }) : await client.from("orders").insert({
        id: draftId, workspace_id: workspaceId, customer: form.customer.trim(),
        phone: normalizedPhone, items: form.items.trim(), address: form.address.trim(),
        total_xof: Number(form.total),
      });
      if (failure && failure.code !== "23505") {
        setError("Création impossible. Vérifiez les champs et le numéro de téléphone.");
        return;
      }
      setForm(initialOrder);
      setMessageId(null);
      setDraftId(crypto.randomUUID());
      setRevision((value) => value + 1);
    } catch {
      setError("Connexion interrompue. Réessayez avec les mêmes données.");
    } finally {
      setBusy(false);
    }
  }

  function review(draft: ReviewedMessage) {
    const { messageId: source, ...fields } = draft;
    setDraftId(crypto.randomUUID());
    setMessageId(source);
    setForm(fields);
    setError("");
    setView("orders");
    requestAnimationFrame(() => document.getElementById("new-order")?.scrollIntoView({ block: "start" }));
  }

  const allOrders = orders ?? [];
  const followUps = allOrders.filter(nextAction).sort((a, b) => {
    const aPriority = cashPending(a) || (paid(a) > 0 && a.stage !== "delivered") ? 0 : 1;
    const bPriority = cashPending(b) || (paid(b) > 0 && b.stage !== "delivered") ? 0 : 1;
    return aPriority - bPriority || (a.stage_changed_at ?? a.created_at).localeCompare(b.stage_changed_at ?? b.created_at);
  });
  const visible = view === "today" ? followUps : allOrders;
  return (
    <section className="space-y-5 rounded-lg border p-4">
      <nav aria-label="Gestion des ventes" className="flex flex-wrap gap-2">
        {([["today", "Aujourd’hui"], ["orders", "Commandes"], ["cash", "Caisse"]] as const).map(([id, label]) => (
          <Button key={id} type="button" variant={view === id ? "default" : "outline"}
            aria-pressed={view === id} onClick={() => {
              setView(id);
              setRevision((value) => value + 1);
            }}>{label}</Button>
        ))}
        <Button type="button" variant="ghost" onClick={() => setRevision((value) => value + 1)}>Actualiser</Button>
      </nav>
      {view === "today" && <h2 className="text-xl font-bold">À régler aujourd’hui</h2>}
      {view === "orders" && <h2 className="text-xl font-bold">Commandes</h2>}
      {view === "orders" && <WhatsAppIntake client={client} workspaceId={workspaceId} revision={revision} onReview={review} />}
      {view === "orders" && <WorkspaceCatalog client={client} workspaceId={workspaceId} editable={canCloseCash} />}
      {view === "orders" && <form id="new-order" onSubmit={create} className="grid gap-3 sm:grid-cols-2">
        {([
          ["customer", "Nom du client", "text", 100, true],
          ["phone", "Téléphone (+221)", "tel", 24, true],
          ["address", "Adresse de livraison", "text", 500, false],
          ["total", "Total (FCFA)", "number", undefined, true],
        ] as const).map(([key, label, type, maxLength, required]) => (
          <label key={key} className="grid gap-1 text-sm">
            {label}
            <TextField type={type} required={required} maxLength={maxLength}
              readOnly={key === "phone" && messageId !== null}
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
        {messageId && <Button disabled={busy} type="button" variant="outline" onClick={() => {
          setForm(initialOrder);
          setMessageId(null);
          setDraftId(crypto.randomUUID());
        }}>Annuler la reprise du message</Button>}
      </form>}
      {error && <p role="alert" className="text-sm">{error}</p>}
      {loadError && (
        <div role="alert" className="space-x-2 text-sm">
          <span>Impossible de charger les commandes.</span>
          <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>Réessayer</Button>
        </div>
      )}
      {orders && view === "cash" && (
        <div className="space-y-4">
          <CashClose client={client} workspaceId={workspaceId} revision={revision} editable={canCloseCash} />
          {allOrders.filter(cashPending).map((order) => (
            <OrderCard key={order.id} order={order} client={client} workspaceId={workspaceId} userId={userId} canCloseCash={canCloseCash}
              refresh={() => setRevision((value) => value + 1)} />
          ))}
        </div>
      )}
      {orders && view !== "cash" && (
        <>
          {!visible.length && <p>Aucune commande dans cette vue.</p>}
          {visible.map((order) => (
            <OrderCard key={order.id} order={order} client={client} workspaceId={workspaceId} userId={userId} canCloseCash={canCloseCash}
              refresh={() => setRevision((value) => value + 1)} />
          ))}
        </>
      )}      {orders === null && !loadError && <p role="status">Chargement des commandes…</p>}
    </section>
  );
}

function OrderCard({ order, client, refresh, workspaceId, userId, canCloseCash }: {
  order: Order;
  client: SupabaseClient;
  refresh: () => void;
  workspaceId: string;
  userId: string;
  canCloseCash: boolean;
}) {
  const [shareUrl, setShareUrl] = useState("");
  const [courier, setCourier] = useState("");
  const [courierUrl, setCourierUrl] = useState("");
  const [code, setCode] = useState("");
  const [collected, setCollected] = useState("0");
  const [feedback, setFeedback] = useState("");
  const [address, setAddress] = useState(order.address);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [method, setMethod] = useState<Receipt["method"]>("cash");
  const [receiptId, setReceiptId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remaining = order.total_xof - paid(order) - cashPending(order);
  const followUp = nextAction(order);
  const summary = `Bonjour ${order.customer}, voici le récapitulatif de votre commande :\n${order.items}\nTotal : ${money.format(order.total_xof)} FCFA${order.address ? `\nLivraison : ${order.address}` : ""}`;
  const whatsappUrl = `https://wa.me/${order.phone.slice(1)}?text=${encodeURIComponent(shareUrl ? summary + "\nSuivi et paiement : " + shareUrl : summary)}`;

  async function mutate(operation: string,
    parameters: Record<string, unknown>, message: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { error: failure } = await client.rpc(operation, { target_order: order.id, ...parameters });
      if (failure) setError(message);
      else if (operation === "confirm_order_delivery") setCode("");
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

  async function issueLink() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data, error: failure } = await client.rpc("issue_order_link", { target_order: order.id });
      if (failure || typeof data !== "string") setError("Impossible de créer le lien de suivi.");
      else setShareUrl(new URL("/commande/" + data, window.location.origin).href);
    } catch {
      setError("Impossible de créer le lien de suivi.");
    } finally {
      setBusy(false);
    }
  }

  async function shareCourier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data, error: failure } = await client.rpc("issue_courier_link", {
        target_order: order.id, courier: courier.trim(),
      });
      if (failure || typeof data !== "string") setError("Créez d’abord le lien de suivi client, puis réessayez.");
      else setCourierUrl(new URL("/livraison/" + data, window.location.origin).href);
    } catch {
      setError("Impossible de créer la fiche livreur.");
    } finally {
      setBusy(false);
    }
  }

  async function wave() {
    if (busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session) throw new Error("Session required");
      const response = await fetch("/api/wave-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ orderId: order.id }),
      });
      const result = await response.json();
      if (response.ok) {
        setFeedback(result.paid ? "Paiement Wave confirmé." : "Paiement Wave disponible sur la fiche de suivi.");
        refresh();
      } else {
        setError(result.error === "disabled" ? "Wave n’est pas encore activé pour ce pilote." :
          result.error === "expired" ? "Lien Wave expiré. Relancez la création du paiement." :
          "Paiement Wave à vérifier avant de réessayer ou d’encaisser autrement.");
      }
    } catch {
      setError("Impossible de vérifier le paiement Wave.");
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
      {followUp && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="grow text-sm font-medium">{followUp}</p>
          {order.assigned_to && order.assigned_to !== userId ? <span className="text-sm">Pris en charge par l’équipe</span> :
            <Button disabled={busy} size="sm" variant="outline" onClick={() =>
              void mutate("assign_order", { take_order: !order.assigned_to }, "La prise en charge a changé.")}>
              {order.assigned_to ? "Me retirer du suivi" : "Prendre en charge"}
            </Button>}
          {order.assigned_to && order.assigned_to !== userId && <span className="text-sm">Pris en charge par un autre membre</span>}
        </div>
      )}
      {openRequests(order).map((request) => (
        <div key={request.id} className="space-y-2 rounded-md bg-muted p-3 text-sm">
          <strong>{requestLabels[request.kind]}</strong>
          <p className="whitespace-pre-wrap break-words">{request.message}</p>
          {request.kind === "change" && order.stage === "confirmed" && (
            <OrderRevision client={client} workspaceId={workspaceId} previousTotal={order.total_xof}
              hasPayment={paid(order) > 0} disabled={busy} onApply={(replacement, expected_total) =>
                void mutate("replace_order_items", { request_id: request.id, replacement, expected_total },
                  "Modification refusée. Vérifiez le catalogue, le paiement et l’étape de livraison.")} />
          )}
          {request.kind === "change" && (order.stage === "ready" || order.stage === "delivered") &&
            <p>Cette demande doit être traitée en échange ou en SAV avec le client.</p>}
          <div className="flex flex-wrap gap-2">
            {request.kind === "address" && order.stage === "confirmed" && (
              <Button disabled={busy} size="sm" onClick={() => void mutate("resolve_order_request",
                { request_id: request.id, apply_address: true }, "Impossible d’appliquer cette nouvelle adresse.")}>
                Appliquer l’adresse
              </Button>
            )}
            <Button disabled={busy} size="sm" variant="outline" onClick={() => void mutate("resolve_order_request",
              { request_id: request.id, apply_address: false }, "Impossible de clôturer la demande.")}>
              Marquer traitée
            </Button>
          </div>
        </div>
      ))}
      {order.stage === "ready" && (
        <form className="grid gap-2 rounded-md border p-2 sm:grid-cols-2" onSubmit={shareCourier}>
          <label className="text-sm">Nom du livreur
            <TextField required maxLength={100} value={courier}
              onChange={(event) => setCourier(event.target.value)} />
          </label>
          <Button type="submit" className="self-end" variant="outline" disabled={busy || !courier.trim()}>
            {courierUrl ? "Renouveler la fiche livreur" : "Créer la fiche livreur"}
          </Button>
          {courierUrl && <TextField className="sm:col-span-2" readOnly aria-label="Lien privé à envoyer au livreur"
            value={courierUrl} onFocus={(event) => event.target.select()} />}
        </form>
      )}
      {order.stage === "ready" && (
        <form className="grid gap-2 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          void mutate("confirm_order_delivery", { code, cash_collected: Number(collected) },
            "Remise refusée. Vérifiez le code, le montant et le statut Wave.");
        }}>
          <label className="text-sm">Code donné par le client
            <TextField required minLength={8} maxLength={8} pattern="[A-Fa-f0-9]{8}" value={code}
              onChange={(event) => setCode(event.target.value)} />
          </label>
          <label className="text-sm">Espèces collectées (FCFA)
            <TextField type="number" min={0} max={remaining} required value={collected}
              onChange={(event) => setCollected(event.target.value)} />
          </label>
          <Button type="submit" disabled={busy}>Confirmer la remise du colis</Button>
        </form>
      )}
      {cashPending(order) > 0 && (
        <div className="space-y-2 rounded-md bg-muted p-2 text-sm">
          <p>Chez {order.order_deliveries?.courier_name ?? "le livreur"} : {money.format(cashPending(order))} FCFA</p>
          {canCloseCash && <Button type="button" disabled={busy} onClick={() => void mutate("confirm_cash_handover", {},
            "La remise à la caisse n’a pas été confirmée.")}>Confirmer la remise à la caisse</Button>}
        </div>
      )}
      <p className="text-sm">Reçus saisis : {money.format(paid(order))} FCFA · Solde : {money.format(remaining)} FCFA</p>
      {(order.stage === "draft" || order.stage === "confirmed") && (
        <Button disabled={busy || (order.stage === "confirmed" && !order.address)} variant="outline"
          onClick={() => void mutate("advance_order", { expected_stage: order.stage }, "Étape non modifiée. Vérifiez l’état de la commande.")}>
          {actions[order.stage]}
        </Button>
      )}
      {order.stage !== "draft" && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} variant="outline" onClick={issueLink}>
            {shareUrl ? "Renouveler le lien" : "Créer un lien de suivi"}
          </Button>
          {(shareUrl || remaining > 0) && <Button disabled={busy} variant="outline" onClick={wave}>
            Créer ou vérifier le paiement Wave
          </Button>}
          {shareUrl && <TextField readOnly aria-label="Lien de suivi" value={shareUrl}
            onFocus={(event) => event.target.select()} />}
        </div>
      )}
      {order.stage !== "draft" && (
        <a className="ml-2 text-sm underline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">{shareUrl ? "Partager le lien dans WhatsApp" : "Ouvrir le récapitulatif dans WhatsApp"}</a>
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
      {order.stage !== "draft" && remaining > 0 && (!order.wave_checkouts || order.wave_checkouts.settled_at) && (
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
              {money.format(receipt.amount_xof)} FCFA · {receiptLabels[receipt.method]} · {receipt.reference}
            </li>
          ))}
        </ul>
      )}
      {order.order_revisions.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer">Historique des changements</summary>
          <ul className="space-y-1 pt-2">
            {order.order_revisions.map((revision) => (
              <li key={revision.id}>
                {new Date(revision.created_at).toLocaleString("fr-SN", { timeZone: "Africa/Dakar" })} ·
                {" "}{money.format(revision.before_total_xof)} → {money.format(revision.after_total_xof)} FCFA
              </li>
            ))}
          </ul>
        </details>
      )}
      {feedback && <p role="status" className="text-sm">{feedback}</p>}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </article>
  );
}
