import { FormEvent, useState } from "react";
import { Bot, CheckCircle2, Plug, Send, ShoppingBag, Terminal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { IntegrationItem, UnifiedThread } from "@/data/workspaceSeed";

const PRESET_PROMPTS = [
  "Résume les leads qualifiés par l'IA aujourd'hui",
  "Quels paniers Shopify / WooCommerce sont abandonnés ?",
  "Quel est le total pipeline actif dans le CRM ?",
];

export function IntegrationsMcpView({
  integrations,
  threads,
  onToggleIntegration,
  onTriggerAbandonedCart,
}: {
  integrations: IntegrationItem[];
  threads: UnifiedThread[];
  onToggleIntegration: (id: string) => void;
  onTriggerAbandonedCart: () => void;
}) {
  const { notify } = useNotify();
  const [mcpInput, setMcpInput] = useState(PRESET_PROMPTS[0]);
  const [mcpLog, setMcpLog] = useState<{ q: string; a: string }[]>([
    {
      q: "Résume l'activité omnicanale du jour",
      a: `Connecteur MCP actif : ${threads.length} fils unifiés (WhatsApp, TikTok, Instagram, Appels), 180 interactions résolues par les Agents IA Nadia & Kofi.`,
    },
  ]);

  const runMcpQuery = (prompt: string) => {
    const q = prompt.trim();
    if (!q) return;
    let answer = "";
    if (/panier|shopify|woo|commande/i.test(q)) {
      const abandoned = threads.filter((t) => t.shopifyOrder?.status === "Panier abandonné");
      answer = `${abandoned.length} panier(s) abandonné(s) détecté(s) : ${abandoned
        .map((t) => `${t.contact} (${t.shopifyOrder?.orderId} — ${t.shopifyOrder?.total})`)
        .join(", ")}. Relance WhatsApp + Wave prête.`;
    } else if (/pipeline|crm|total|chiffre/i.test(q)) {
      answer = `Pipeline CRM synchronisé (HubSpot + Noormarket) : 3 opportunités actives (Teranga Distribution 240 000 FCFA/mois, Teranga Mode 95 000 FCFA, Payme Finance 450 000 FCFA/mois).`;
    } else {
      const qualified = threads.filter((t) => t.status === "Qualifié IA");
      answer = `${qualified.length} lead(s) qualifié(s) automatiquement par l'IA : ${qualified
        .map((t) => `${t.contact} (${t.company})`)
        .join(", ")}. Prochaine action suggérée : appel Click-to-Call ou lien Wave.`;
    }
    setMcpLog((prev) => [{ q, a: answer }, ...prev]);
    setMcpInput("");
    notify({ title: "Requête MCP exécutée avec succès" });
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    runMcpQuery(mcpInput);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Claude / ChatGPT MCP Live Connector */}
      <div className="space-y-6">
        <Panel className="p-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Terminal className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-black text-foreground">
                Connecteur MCP (Claude & ChatGPT)
              </h2>
              <p className="text-xs text-muted-foreground">
                Interrogez vos appels, conversations WhatsApp/TikTok et votre CRM en langage
                naturel via le Model Context Protocol.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => runMcpQuery(p)}
                className="cursor-pointer rounded-full border border-primary/20 bg-home-mint px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
              >
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
            <TextField
              value={mcpInput}
              onChange={(e) => setMcpInput(e.target.value)}
              placeholder="Posez une question à Claude / ChatGPT MCP..."
            />
            <Button type="submit">
              <Send className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-4 space-y-2.5">
            {mcpLog.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-background p-3.5 text-xs"
              >
                <p className="font-bold text-foreground">Vous : {entry.q}</p>
                <p className="mt-1.5 flex items-start gap-1.5 leading-relaxed text-primary">
                  <Bot className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{entry.a}</span>
                </p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-black text-foreground">
                <ShoppingBag className="h-5 w-5 text-primary" />
                Automatisation E-commerce (Shopify / WooCommerce)
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Déclenchez une relance WhatsApp + lien Mobile Money pour tous les paniers
                abandonnés.
              </p>
            </div>
            <Button type="button" size="sm" onClick={onTriggerAbandonedCart}>
              Relancer les paniers
            </Button>
          </div>
        </Panel>
      </div>

      {/* Live Integrations Toggles */}
      <Panel className="p-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Plug className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-black text-foreground">
              Connecteurs actifs ({integrations.filter((i) => i.connected).length}/
              {integrations.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Activez ou désactivez vos intégrations CRM, E-commerce et Paiements Afrique.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {integrations.map((it) => (
            <div
              key={it.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-background p-3.5 text-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-foreground">{it.name}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold">
                    {it.category}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-muted-foreground">{it.description}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    it.connected ? "text-brand-bright" : "text-muted-foreground"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {it.connected ? "Connecté" : "Inactif"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onToggleIntegration(it.id);
                    notify({
                      title: `${it.name} ${it.connected ? "déconnecté" : "activé"}`,
                    });
                  }}
                  className="cursor-pointer font-bold text-primary hover:underline"
                >
                  {it.connected ? "Désactiver" : "Connecter"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
