import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

type Suggestion = {
  transcript: string;
  lines: { name: string; quantity: number; unit: number; evidence: string }[];
  address: string;
  question: string;
};
type Message = {
  id: string;
  customer: string;
  phone: string;
  kind: "audio" | "text";
  body: string | null;
  suggestion: Suggestion | null;
};
type Variant = { id: string; name: string; price_xof: number; available: boolean };

export type ReviewedMessage = {
  customer: string;
  phone: string;
  items: string;
  total: string;
  address: string;
  messageId: string;
};

export function WhatsAppIntake({ client, workspaceId, revision, onReview }: {
  client: SupabaseClient;
  workspaceId: string;
  revision: number;
  onReview: (draft: ReviewedMessage) => void;
}) {
  const [messages, setMessages] = useState<Message[]>();
  const [analysis, setAnalysis] = useState<Record<string, Suggestion>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void client.from("whatsapp_intake").select("id,customer,phone,kind,body,suggestion")
      .eq("workspace_id", workspaceId).is("reviewed_order_id", null)
      .order("created_at", { ascending: false }).limit(30)
      .abortSignal(controller.signal).returns<Message[]>()
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure) setError("Impossible de charger les messages WhatsApp.");
        else setMessages(data ?? []);
      });
    return () => controller.abort();
  }, [client, workspaceId, revision, reload]);

  async function analyze(id: string) {
    if (busy) return;
    setBusy(id);
    setError("");
    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session) throw new Error("Session required");
      const response = await fetch("/api/whatsapp-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ messageId: id }),
      });
      if (response.status === 503) setError("L’analyse n’est pas activée pour ce pilote.");
      else if (!response.ok) setError("Analyse indisponible. Vérifiez le message dans WhatsApp ou préparez la commande à la main.");
      else {
        const draft = await response.json() as Suggestion;
        setAnalysis((previous) => ({ ...previous, [id]: draft }));
      }
    } catch {
      setError("Impossible d’analyser le message.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <details className="space-y-3 rounded-md border p-3">
      <summary className="cursor-pointer font-semibold">Messages WhatsApp à traiter</summary>
      <Button variant="outline" size="sm" onClick={() => {
        setError("");
        setReload((value) => value + 1);
      }}>Rafraîchir les messages</Button>
      {error && <p role="alert" className="text-sm">{error}</p>}
      {!messages?.length && <p className="text-sm text-muted-foreground">{messages ? "Aucun message à traiter." : "Chargement des messages…"}</p>}
      {messages?.map((message) => {
        const draft = analysis[message.id] ?? message.suggestion;
        const total = draft?.lines.reduce((sum, line) => sum + line.unit * line.quantity, 0) ?? 0;
        return (
          <article className="space-y-2 rounded-md border p-3 text-sm" key={message.id}>
            <h3 className="font-semibold">{message.customer} · {message.kind === "audio" ? "Vocal" : "Message"}</h3>
            {message.body && <p className="whitespace-pre-wrap break-words">{message.body}</p>}
            {draft && (
              <div className="space-y-2">
                {message.kind === "audio" && <details>
                  <summary>Transcription à vérifier</summary>
                  <p className="whitespace-pre-wrap break-words">{draft.transcript}</p>
                </details>}
                {draft.lines.map((line, index) => (
                  <div key={index}>
                    <strong>{line.quantity} × {line.name}</strong>
                    <p className="break-words text-muted-foreground">« {line.evidence} »</p>
                  </div>
                ))}
                {draft.address && <p className="break-words">Repère cité : « {draft.address} »</p>}
                {draft.question && <p className="break-words">À clarifier : {draft.question}</p>}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {!draft && <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => void analyze(message.id)}>
                {busy === message.id ? "Analyse en cours…" : "Préparer avec l’IA"}
              </Button>}
              <Button size="sm" variant="outline" asChild>
                <a href={"https://wa.me/" + message.phone.slice(1) + (draft?.question ? "?text=" + encodeURIComponent(draft.question) : "")}
                  target="_blank" rel="noreferrer">{draft?.question ? "Clarifier dans WhatsApp" : "Ouvrir WhatsApp"}</a>
              </Button>
              <Button size="sm" onClick={() => onReview({
                customer: message.customer, phone: message.phone, address: draft?.address ?? "",
                items: draft?.lines.map((line) => line.quantity + " × " + line.name).join("\n").slice(0, 1000) ?? "",
                total: total > 0 && total <= 25000000 ? String(total) : "", messageId: message.id,
              })}>Relire et préparer le brouillon</Button>
            </div>
          </article>
        );
      })}
    </details>
  );
}

export function WorkspaceCatalog({ client, workspaceId, editable }: {
  client: SupabaseClient;
  workspaceId: string;
  editable: boolean;
}) {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void client.from("catalog_variants").select("id,name,price_xof,available").eq("workspace_id", workspaceId)
      .order("name").abortSignal(controller.signal).returns<Variant[]>()
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure) setError("Impossible de charger les variantes.");
        else setVariants(data ?? []);
      });
    return () => controller.abort();
  }, [client, workspaceId, revision]);

  async function change(event: FormEvent<HTMLFormElement> | null, variant?: Variant) {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { error: failure } = variant ?
        await client.from("catalog_variants").update({ available: !variant.available }).eq("id", variant.id)
          .eq("workspace_id", workspaceId).select("id").single() :
        await client.from("catalog_variants").insert({
          workspace_id: workspaceId, name: name.trim(), price_xof: Number(price),
        });
      if (failure) setError("Modification impossible. Vérifiez les droits et le nom de la variante.");
      else {
        if (!variant) { setName(""); setPrice(""); }
        setRevision((value) => value + 1);
      }
    } catch {
      setError("Connexion interrompue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="space-y-3 rounded-md border p-3">
      <summary className="cursor-pointer font-semibold">Catalogue et variantes</summary>
      {editable && (
        <form onSubmit={change} className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm">Produit et variante
            <TextField required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="text-sm">Prix (FCFA)
            <TextField required type="number" min={1} max={25000000} value={price} onChange={(event) => setPrice(event.target.value)} />
          </label>
          <Button type="submit" disabled={busy || !name.trim()}>Ajouter la variante</Button>
        </form>
      )}
      {!variants.length && <p className="text-sm">Aucune variante ajoutée.</p>}
      <ul className="space-y-2 text-sm">
        {variants.map((variant) => (
          <li key={variant.id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="break-all">{variant.name} · {variant.price_xof.toLocaleString("fr-SN")} FCFA</span>
            {editable ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void change(null, variant)}>
              {variant.available ? "Retirer de la vente" : "Rendre disponible"}
            </Button> : <span>{variant.available ? "Disponible" : "Indisponible"}</span>}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="text-sm">{error}</p>}
    </details>
  );
}
