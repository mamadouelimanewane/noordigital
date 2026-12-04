import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/FormControls";
import { Panel } from "@/components/ui/Surface";
import { supabase } from "@/lib/supabase";

type CustomerOrder = {
  shop: string;
  items: string;
  address: string;
  stage: "confirmed" | "ready" | "delivered";
  total: number;
  received: number;
  deliveryCode: string | null;
  paymentUrl: string | null;
  openRequest: boolean;
};
const stageLabel = { confirmed: "Confirmée", ready: "Prête pour la remise", delivered: "Livrée" };
const money = new Intl.NumberFormat("fr-SN");

export function CustomerOrderPage() {
  const { token = "" } = useParams();
  const [result, setResult] = useState<{ token: string; order: CustomerOrder | null }>();
  const [kind, setKind] = useState("address");
  const [details, setDetails] = useState("");
  const [feedback, setFeedback] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const order = result?.token === token ? result.order : undefined;

  useEffect(() => {
    document.title = "Suivi de commande | Noormarket";
    if (!supabase || !/^[a-f0-9]{64}$/.test(token)) return;
    const controller = new AbortController();
    void supabase.rpc("read_order_link", { token }).abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      setResult({ token, order: error ? null : data as CustomerOrder | null });
    });
    return () => controller.abort();
  }, [token, revision]);

  function addPosition() {
    if (!navigator.geolocation) {
      setFeedback("La localisation est indisponible sur ce téléphone.");
      return;
    }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const position = coords.latitude.toFixed(5) + ", " + coords.longitude.toFixed(5);
      setDetails((previous) => (previous.trim().slice(0, 450) + "\nPosition GPS : " + position).trim());
    }, () => setFeedback("Position indisponible. Vous pouvez saisir un repère."), { timeout: 8000 });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setFeedback("");
    try {
      const { error } = await supabase.rpc("request_order_help", {
        token, request_kind: kind, details: details.trim(),
      });
      if (error) setFeedback("La demande n’a pas été transmise. Actualisez le suivi ou réessayez.");
      else {
        setDetails("");
        setFeedback("Demande transmise à la boutique.");
        setRevision((value) => value + 1);
      }
    } catch {
      setFeedback("La connexion a été interrompue. Actualisez le suivi avant de réessayer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <img src="/images/noormarket-logo.svg" alt="Noormarket" className="mb-6 h-8" />
      <Panel className="space-y-5 p-5 sm:p-7">
        <h1 className="text-xl font-bold">Suivi de commande</h1>
        {!supabase || !/^[a-f0-9]{64}$/.test(token) || order === null ? (
          <p>Cette fiche est indisponible. Demandez à la boutique un lien de suivi valide.</p>
        ) : order === undefined ? <p role="status">Chargement de votre commande…</p> : (
          <>
            <p className="font-semibold">{order.shop} · {stageLabel[order.stage]}</p>
            <p className="whitespace-pre-wrap break-words">{order.items}</p>
            {order.address && <p className="break-words text-sm">Adresse de livraison : {order.address}</p>}
            <dl className="grid grid-cols-2 gap-2 rounded-md bg-muted p-3 text-sm">
              <dt>Total</dt><dd className="text-right">{money.format(order.total)} FCFA</dd>
              <dt>Montant enregistré</dt><dd className="text-right">{money.format(order.received)} FCFA</dd>
              <dt>Solde</dt><dd className="text-right font-semibold">{money.format(order.total - order.received)} FCFA</dd>
            </dl>
            {order.paymentUrl && (
              <Button asChild><a rel="noreferrer" href={order.paymentUrl}>Payer avec Wave</a></Button>
            )}
            <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>Actualiser le suivi</Button>
            {order.deliveryCode && (
              <div className="rounded-md border p-3">
                <strong className="tracking-widest">{order.deliveryCode}</strong>
                <p className="text-sm">Donnez ce code au livreur au moment où vous recevez le colis.</p>
              </div>
            )}
            {order.openRequest ? <p className="text-sm">Une demande est en cours auprès de la boutique.</p> : (
              <form onSubmit={submit} className="space-y-3 border-t pt-4">
                <label className="grid gap-1 text-sm">Contacter la boutique
                  <select value={kind} onChange={(event) => setKind(event.target.value)} className="h-10 rounded-md border bg-background px-2">
                    <option value="address">Préciser l’adresse ou le repère</option>
                    <option value="change">Demander un changement ou un échange</option>
                    <option value="help">Autre demande</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm">Votre message
                  <TextAreaField value={details} required maxLength={500} onChange={(event) => setDetails(event.target.value)} />
                </label>
                {kind === "address" && <Button variant="outline" type="button" onClick={addPosition}>Ajouter ma position</Button>}
                <Button type="submit" disabled={busy || !details.trim()}>Envoyer à la boutique</Button>
              </form>
            )}
            {feedback && <p role="status" className="text-sm">{feedback}</p>}
          </>
        )}
      </Panel>
    </main>
  );
}

export function PaymentReturnPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <Panel className="space-y-4 p-6">
        <h1 className="text-xl font-bold">Suivi du paiement</h1>
        <p>Rouvrez la fiche reçue dans WhatsApp pour consulter l’état du paiement confirmé par Wave.</p>
      </Panel>
    </main>
  );
}
