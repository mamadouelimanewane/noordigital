import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

type Variant = { id: string; name: string; price_xof: number };
type Line = { row: string; variant_id: string; quantity: number };
const newLine = (): Line => ({ row: crypto.randomUUID(), variant_id: "", quantity: 1 });

export function OrderRevision({ client, workspaceId, previousTotal, hasPayment, disabled, onApply }: {
  client: SupabaseClient;
  workspaceId: string;
  previousTotal: number;
  hasPayment: boolean;
  disabled: boolean;
  onApply: (lines: { variant_id: string; quantity: number }[], total: number) => void;
}) {
  const [variants, setVariants] = useState<Variant[] | null>(null);
  const [lines, setLines] = useState<Line[]>(() => [newLine()]);
  const [approved, setApproved] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void client.from("catalog_variants").select("id,name,price_xof").eq("workspace_id", workspaceId)
      .eq("available", true).order("name").abortSignal(controller.signal).returns<Variant[]>()
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        setError(Boolean(failure));
        setVariants(data ?? []);
      });
    return () => controller.abort();
  }, [client, workspaceId, open]);

  const total = lines.reduce((sum, line) =>
    sum + (variants?.find((variant) => variant.id === line.variant_id)?.price_xof ?? 0) * line.quantity, 0);
  const valid = lines.every((line) => line.variant_id && line.quantity >= 1 && line.quantity <= 100) &&
    new Set(lines.map((line) => line.variant_id)).size === lines.length && total > 0 &&
    (!hasPayment || total === previousTotal);

  function revise(index: number, patch: Partial<Line>) {
    setLines((previous) => previous.map((line, row) => row === index ? { ...line, ...patch } : line));
    setApproved(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (approved && valid && !disabled) {
      onApply(lines.map(({ variant_id, quantity }) => ({ variant_id, quantity })), total);
    }
  }

  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)} className="space-y-2 rounded-md border p-2">
      <summary className="cursor-pointer font-medium">Préparer une nouvelle composition</summary>
      <p>Composez la liste complète avec le catalogue. Vérifiez la disponibilité avec la boutique et l’accord du client.</p>
      {error && <p role="alert">Catalogue indisponible. Rouvrez ce panneau pour réessayer.</p>}
      {open && !variants && <p role="status">Chargement des variantes…</p>}
      {Boolean(variants?.length) && (
        <form onSubmit={submit} className="space-y-2">
          {lines.map((line, index) => (
            <div key={line.row} className="grid gap-2 sm:grid-cols-[1fr_7rem_auto]">
              <label>Variante
                <select required value={line.variant_id} onChange={(event) => revise(index, { variant_id: event.target.value })}
                  className="block h-10 w-full rounded-md border bg-background px-2">
                  <option value="">Choisir</option>
                  {variants?.map((variant) => <option value={variant.id} key={variant.id}>{variant.name}</option>)}
                </select>
              </label>
              <label>Quantité
                <TextField type="number" min={1} max={100} required value={line.quantity || ""}
                  onChange={(event) => revise(index, { quantity: Number(event.target.value) })} />
              </label>
              {lines.length > 1 && <Button className="self-end" type="button" variant="outline" onClick={() => {
                setLines((previous) => previous.filter((item) => item.row !== line.row));
                setApproved(false);
              }}>Retirer</Button>}
            </div>
          ))}
          {lines.length < 20 && <Button type="button" variant="outline" onClick={() => {
            const line = newLine();
            setLines((previous) => [...previous, line]);
            setApproved(false);
          }}>Ajouter une ligne</Button>}
          <p>Nouveau total : {total.toLocaleString("fr-SN")} FCFA.
            {total !== previousTotal && <> Écart : {(total - previousTotal).toLocaleString("fr-SN")} FCFA.</>}
          </p>
          {hasPayment && total !== previousTotal && <p>Un complément ou un remboursement exige un traitement séparé.</p>}
          <label className="flex gap-2">
            <input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} />
            Le client a accepté le nouveau récapitulatif.
          </label>
          <Button type="submit" disabled={!approved || !valid || disabled}>Appliquer la nouvelle composition</Button>
        </form>
      )}
      {variants?.length === 0 && !error && <p>Ajoutez des variantes disponibles dans le catalogue.</p>}
    </details>
  );
}
