import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";
import { Panel } from "@/components/ui/Surface";
import { supabase } from "@/lib/supabase";

type Delivery = { shop: string; customer: string; phone: string; address: string; delivered: boolean; cashDue: number };

export function CourierOrderPage() {
  const { token = "" } = useParams();
  const [data, setData] = useState<{ token: string; delivery: Delivery | null }>();
  const [code, setCode] = useState("");
  const [cash, setCash] = useState("0");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = /^[a-f0-9]{64}$/.test(token);
  const delivery = data?.token === token ? data.delivery : undefined;

  useEffect(() => {
    document.title = "Remise du colis | Noormarket";
    if (!supabase || !valid) return;
    const controller = new AbortController();
    void supabase.rpc("read_courier_link", { token }).abortSignal(controller.signal).then(({ data: result, error: failure }) => {
      if (!controller.signal.aborted) setData({ token, delivery: failure ? null : result as Delivery | null });
    });
    return () => controller.abort();
  }, [token, valid]);

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !delivery || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await supabase.rpc("confirm_courier_delivery", { token, code, cash_collected: Number(cash) });
      if (result.error || result.data !== true) setError("Remise refusée. Vérifiez le code ou contactez la boutique.");
      else setData({ token, delivery: { ...delivery, delivered: true } });
    } catch {
      setError("Connexion interrompue. Actualisez la fiche pour vérifier la remise.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Panel className="space-y-4 p-5">
        <h1 className="text-xl font-bold">Remise du colis</h1>
        {!valid || !supabase || delivery === null ? <p>Fiche indisponible. Demandez un nouveau lien à la boutique.</p> :
          delivery === undefined ? <p role="status">Chargement de la livraison…</p> :
          delivery.delivered ? <p role="status">Colis remis. La boutique peut clôturer les espèces collectées.</p> : (
            <>
              <p>{delivery.shop} · {delivery.customer}</p>
              <p className="break-words">{delivery.address}</p>
              <a className="underline" href={"tel:" + delivery.phone}>Appeler le client</a>
              <form onSubmit={confirm} className="space-y-3">
                <label className="grid gap-1 text-sm">Code donné par le client
                  <TextField required minLength={8} maxLength={8} pattern="[A-Fa-f0-9]{8}" value={code}
                    onChange={(event) => setCode(event.target.value)} />
                </label>
                <label className="grid gap-1 text-sm">Espèces collectées (FCFA)
                  <TextField type="number" required min={0} max={delivery.cashDue} value={cash}
                    onChange={(event) => setCash(event.target.value)} />
                </label>
                <p className="text-sm">Maximum à collecter : {delivery.cashDue.toLocaleString("fr-SN")} FCFA.</p>
                <Button type="submit" disabled={busy}>Confirmer la remise</Button>
              </form>
            </>
          )}
        {error && <p role="alert" className="text-sm">{error}</p>}
      </Panel>
    </main>
  );
}
