import { useState } from "react";
import { ArrowRight, Bot, CheckCircle2, Clock, Headphones, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { useNotify } from "@/components/ui/ToastProvider";
import { QueueAgent } from "@/data/workspaceSeed";

export function HybridQueueView({ agents }: { agents: QueueAgent[] }) {
  const { notify } = useNotify();
  const [overflowAi, setOverflowAi] = useState(true);
  const [afterHoursAi, setAfterHoursAi] = useState(true);
  const [handoffState, setHandoffState] = useState<"ai" | "transferring" | "human">("ai");

  const triggerWarmHandoff = () => {
    setHandoffState("transferring");
    window.setTimeout(() => {
      setHandoffState("human");
      notify({
        title: "Transfert chaud IA → Humain effectué",
        description: "Aminata Koné a reçu la fiche client + transcription complète.",
      });
    }, 650);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <Panel className="p-5">
        <div className="border-b border-border pb-4">
          <h2 className="text-lg font-black text-foreground">
            File d'attente hybride (Humains + Agents IA)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Vos agents IA vocaux et chat partagent la même file que vos conseillers pour garantir 0
            appel sans réponse, 24h/24 et 7j/7.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {agents.map((agent) => {
            const isAi = agent.kind === "Agent IA";
            return (
              <div
                key={agent.id}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isAi
                        ? "bg-purple-500/15 text-purple-700"
                        : "bg-emerald-500/15 text-emerald-700"
                    }`}
                  >
                    {isAi ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                    {agent.kind}
                  </span>
                  <span className="text-xs font-semibold text-primary">{agent.status}</span>
                </div>
                <h3 className="mt-2 font-bold text-foreground">{agent.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{agent.specialty}</p>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span>
                    En cours : <strong>{agent.activeCalls}</strong>
                  </span>
                  <span>
                    Résolus aujourd'hui : <strong>{agent.resolvedToday}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5">
            <div>
              <p className="text-xs font-bold text-foreground">Débordement file saturée</p>
              <p className="text-[11px] text-muted-foreground">
                L'Agent IA décroche après 15s d'attente
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOverflowAi((v) => !v)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold ${
                overflowAi ? "bg-brand-bright text-primary" : "bg-secondary text-muted-foreground"
              }`}
            >
              {overflowAi ? "Actif" : "Inactif"}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5">
            <div>
              <p className="text-xs font-bold text-foreground">Permanence Nuit & Week-end</p>
              <p className="text-[11px] text-muted-foreground">
                Agents IA vocaux actifs 24h/24
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAfterHoursAi((v) => !v)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold ${
                afterHoursAi ? "bg-brand-bright text-primary" : "bg-secondary text-muted-foreground"
              }`}
            >
              {afterHoursAi ? "Actif" : "Inactif"}
            </button>
          </div>
        </div>
      </Panel>

      <Panel className="flex flex-col justify-between p-5">
        <div>
          <span className="home-badge">● Transfert chaud IA → Humain</span>
          <h3 className="mt-3 text-base font-black text-foreground">
            Simulateur de passation avec contexte
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            L'Agent IA qualifie l'appelant puis transfère vers un conseiller humain avec le résumé.
          </p>

          <div className="mt-4 space-y-3 rounded-xl border border-border bg-background p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-primary">
                {handoffState === "ai"
                  ? "Agent IA Nadia en ligne..."
                  : handoffState === "transferring"
                  ? "Transfert en cours..."
                  : "Conseillère Aminata Koné connectée"}
              </span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="rounded-lg bg-secondary/60 p-3 leading-relaxed text-foreground">
              <strong>Résumé transmis automatiquement :</strong> Client : Groupe Horizon Abidjan •
              Besoin : 20 postes SIP + WhatsApp API • Budget validé • Demande validation contrat.
            </div>

            {handoffState === "human" && (
              <div className="flex items-center gap-2 rounded-lg bg-home-mint p-2.5 font-bold text-primary">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Transfert réussi en 1,2 s — Le client n'a pas eu à se répéter !
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {handoffState !== "human" ? (
            <Button type="button" className="w-full" onClick={triggerWarmHandoff}>
              <Headphones className="h-4 w-4" /> Transférer à Aminata Koné{" "}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setHandoffState("ai")}
            >
              <Sparkles className="h-4 w-4" /> Réinitialiser la démo
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}
