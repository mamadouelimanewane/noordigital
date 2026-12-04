import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

type Report = {
  wave: number;
  cash: number;
  transfers: number;
  pendingCash: number;
  count: number;
  receipts: { id: string; customer: string; amount_xof: number; method: "wave" | "cash" | "external_transfer"; reference: string }[];
  lastClosure: { counted: number; cash: number; wave: number; transfers: number; at: string } | null;
};
const labels = { wave: "Wave confirmé", cash: "Espèces", external_transfer: "Transfert vérifié manuellement" };
const money = new Intl.NumberFormat("fr-SN");
const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Dakar", dateStyle: "short" });
const localTime = new Intl.DateTimeFormat("fr-SN", { timeZone: "Africa/Dakar", dateStyle: "short", timeStyle: "short" });

export function CashClose({ client, workspaceId, revision, editable }: {
  client: SupabaseClient;
  workspaceId: string;
  revision: number;
  editable: boolean;
}) {
  const [date, setDate] = useState(() => localDate.format(new Date()));
  const [loaded, setLoaded] = useState<{ date: string; report: Report }>();
  const [attempt, setAttempt] = useState(0);
  const [counted, setCounted] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const report = loaded?.date === date ? loaded.report : undefined;

  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    void client.rpc("read_cash_day", { target_workspace: workspaceId, target_day: date })
      .abortSignal(controller.signal).then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure || !data) setError("Impossible de charger la clôture de caisse.");
        else setLoaded({ date, report: data as Report });
      });
    return () => controller.abort();
  }, [client, workspaceId, revision, date, attempt]);

  async function close(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !report || counted === "") return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const { error: failure } = await client.rpc("close_cash_day", {
        target_workspace: workspaceId, target_day: date, counted_cash: Number(counted),
        expected_cash: report.cash, expected_wave: report.wave, expected_transfers: report.transfers,
      });
      if (failure) setError("Clôture non enregistrée. Vérifiez le comptage et les nouveaux encaissements.");
      else {
        setFeedback("Clôture enregistrée.");
        setCounted("");
      }
      setAttempt((value) => value + 1);
    } catch {
      setError("Connexion interrompue. Actualisez avant de recommencer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Clôture de caisse</h2>
      <label className="grid max-w-xs gap-1 text-sm">Journée à Dakar
        <TextField type="date" required value={date} max={localDate.format(new Date())} onChange={(event) => {
          setDate(event.target.value);
          setFeedback("");
          setError("");
          setCounted("");
        }} />
      </label>
      {error && <p role="alert" className="text-sm">{error}</p>}
      {feedback && <p role="status" className="text-sm">{feedback}</p>}
      {report && (
        <>
          <dl className="grid grid-cols-[1fr_auto] gap-2 rounded-md bg-muted p-3 text-sm">
            <dt>Wave confirmé</dt><dd>{money.format(report.wave)} FCFA</dd>
            <dt>Espèces reçues en caisse</dt><dd>{money.format(report.cash)} FCFA</dd>
            <dt>Transferts vérifiés manuellement</dt><dd>{money.format(report.transfers)} FCFA</dd>
            <dt>Espèces chez les livreurs, toutes journées</dt><dd>{money.format(report.pendingCash)} FCFA</dd>
          </dl>
          {report.lastClosure && (
            <div className="rounded-md border p-3 text-sm">
              <p>Dernière clôture : {localTime.format(new Date(report.lastClosure.at))}.</p>
              <p>Espèces comptées : {money.format(report.lastClosure.counted)} FCFA · Écart :
                {" "}{money.format(report.lastClosure.counted - report.lastClosure.cash)} FCFA.</p>
              {(report.lastClosure.cash !== report.cash || report.lastClosure.wave !== report.wave ||
                report.lastClosure.transfers !== report.transfers) && <p>Des encaissements ont été ajoutés après cette clôture.</p>}
            </div>
          )}
          {editable && (
            <form onSubmit={close} className="flex flex-wrap items-end gap-2">
              <label className="text-sm">Espèces comptées pour la journée (FCFA)
                <TextField type="number" required min={0} max={999999999999} value={counted}
                  disabled={busy} onChange={(event) => setCounted(event.target.value)} />
              </label>
              <Button type="submit" disabled={busy || counted === ""}>Enregistrer la clôture</Button>
              {counted !== "" && <p className="w-full text-sm">Écart à la clôture : {money.format(Number(counted) - report.cash)} FCFA.</p>}
            </form>
          )}
          {report.count > report.receipts.length && <p className="text-sm">Les {report.receipts.length} derniers reçus sur {report.count} sont affichés. Les totaux couvrent toute la journée.</p>}
          {report.receipts.length ? <ul className="space-y-2 text-sm">
            {report.receipts.map((receipt) => (
              <li key={receipt.id} className="break-words rounded-md border p-2">
                {receipt.customer} · {money.format(receipt.amount_xof)} FCFA · {labels[receipt.method]} · {receipt.reference}
              </li>
            ))}
          </ul> : <p>Aucun reçu enregistré pour cette journée.</p>}
        </>
      )}
      {date && !report && !error && <p role="status">Chargement de la caisse…</p>}
    </div>
  );
}
