import { useEffect, useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Pause,
  Phone,
  PhoneCall,
  PhoneMissed,
  PhoneOff,
  Play,
  SkipForward,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { DialerLead } from "@/data/workspaceSeed";

export function PowerDialerView({
  leads,
  onUpdateLeadStatus,
}: {
  leads: DialerLead[];
  onUpdateLeadStatus: (id: string, status: DialerLead["status"]) => void;
}) {
  const { notify } = useNotify();
  const [campaignActive, setCampaignActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inCall, setInCall] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [autoMissedWhatsapp, setAutoMissedWhatsapp] = useState(true);
  const [clickToCallNum, setClickToCallNum] = useState("+225 07 78 31 83 86");
  const [missedLogs, setMissedLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!inCall) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inCall]);

  const currentLead = leads[currentIndex] ?? leads[0];

  const startCall = (num?: string) => {
    setSeconds(0);
    setInCall(true);
    notify({
      title: "Appel sortant en cours (Power Dialer)",
      description: `Connexion HD vers ${num ?? currentLead?.phone}`,
    });
  };

  const endWithStatus = (status: DialerLead["status"]) => {
    if (!currentLead) return;
    setInCall(false);
    onUpdateLeadStatus(currentLead.id, status);

    if (status === "Appel manqué" && autoMissedWhatsapp) {
      const log = `WhatsApp auto envoyé à ${currentLead.name} (${currentLead.phone}) : « Bonjour ${currentLead.name}, nous avons tenté de vous joindre. À quelle heure souhaitez-vous être rappelé ? »`;
      setMissedLogs((prev) => [log, ...prev]);
      notify({
        title: "Rappel automatique WhatsApp déclenché",
        description: `Message envoyé à ${currentLead.name} suite à l'appel manqué.`,
      });
    } else {
      notify({ title: `Statut enregistré : ${status}` });
    }

    if (campaignActive && currentIndex < leads.length - 1) {
      setCurrentIndex((i) => i + 1);
      window.setTimeout(() => {
        setSeconds(0);
        setInCall(true);
      }, 450);
    }
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        {/* Power Dialer Campaign */}
        <Panel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-black text-foreground">
                Power Dialer & File d'appels sortants
              </h2>
              <p className="text-xs text-muted-foreground">
                Enchaînement automatique des prospects CRM avec journalisation en 1 clic.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={campaignActive ? "outline" : "default"}
                onClick={() => {
                  const next = !campaignActive;
                  setCampaignActive(next);
                  if (next) startCall();
                  else setInCall(false);
                }}
              >
                {campaignActive ? (
                  <>
                    <Pause className="h-4 w-4" /> Pause campagne
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Lancer le Power Dialer
                  </>
                )}
              </Button>
            </div>
          </div>

          {currentLead && (
            <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase text-primary">
                    Prospect #{currentIndex + 1} • {currentLead.source}
                  </p>
                  <h3 className="mt-1 text-xl font-black text-foreground">
                    {currentLead.name} — {currentLead.company}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {currentLead.phone} ({currentLead.city}) • {currentLead.lastNote}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-2xl font-black text-primary">
                    {inCall ? formatTimer(seconds) : "Prêt"}
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    {inCall ? "Appel HD actif" : "En attente"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {!inCall ? (
                  <Button type="button" size="sm" onClick={() => startCall()}>
                    <PhoneCall className="h-4 w-4" /> Appeler maintenant
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setInCall(false)}
                  >
                    <PhoneOff className="h-4 w-4" /> Raccrocher
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => endWithStatus("Qualifié")}
                >
                  <CheckCircle2 className="h-4 w-4 text-brand-bright" /> Qualifié
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => endWithStatus("Appel manqué")}
                >
                  <PhoneMissed className="h-4 w-4 text-destructive" /> Appel manqué
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setInCall(false);
                    setCurrentIndex((i) => (i + 1) % leads.length);
                  }}
                >
                  <SkipForward className="h-4 w-4" /> Suivant
                </Button>
              </div>
            </div>
          )}

          <div className="mt-5 space-y-2">
            {leads.map((lead, idx) => (
              <div
                key={lead.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm ${
                  idx === currentIndex ? "border-primary bg-card" : "border-border bg-background"
                }`}
              >
                <div>
                  <p className="font-bold text-foreground">
                    {lead.name}{" "}
                    <span className="font-normal text-muted-foreground">({lead.company})</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {lead.phone} • {lead.lastNote}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                    {lead.status}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setCurrentIndex(idx);
                      startCall(lead.phone);
                    }}
                  >
                    <Phone className="h-4 w-4 text-primary" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Right: Click-to-Call + Auto Missed Call Rule */}
      <div className="space-y-6">
        <Panel className="p-5">
          <h3 className="text-base font-black text-foreground">Click-to-Call Navigateur</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Composez n'importe quel numéro local ou international depuis votre navigateur WebRTC.
          </p>
          <div className="mt-4 flex gap-2">
            <TextField
              value={clickToCallNum}
              onChange={(e) => setClickToCallNum(e.target.value)}
              aria-label="Numéro Click-to-Call"
            />
            <Button type="button" onClick={() => startCall(clickToCallNum)}>
              <PhoneCall className="h-4 w-4" />
            </Button>
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-1.5 text-base font-black text-foreground">
                <Zap className="h-4 w-4 text-brand-bright" />
                Anti-appels manqués (WhatsApp/SMS)
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Envoie automatiquement un message WhatsApp dès qu'un appel est manqué ou sans
                réponse.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAutoMissedWhatsapp((v) => !v)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold ${
                autoMissedWhatsapp
                  ? "bg-brand-bright text-primary"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {autoMissedWhatsapp ? "Actif" : "Inactif"}
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {missedLogs.length === 0 ? (
              <p className="rounded-lg bg-secondary/40 p-3 text-xs text-muted-foreground">
                Cliquez sur <strong>Appel manqué</strong> dans le Power Dialer pour tester le
                déclenchement WhatsApp automatique.
              </p>
            ) : (
              missedLogs.map((log, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg border border-brand-bright/30 bg-home-mint p-3 text-xs text-primary"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{log}</span>
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
