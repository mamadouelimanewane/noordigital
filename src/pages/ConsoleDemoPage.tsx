import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  List,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  PhoneIncoming,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { FieldLabel, TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";

const SAMPLE_THREADS = [
  {
    id: "1",
    contact: "Kouamé Yao",
    company: "Ivoire Distribution",
    channel: "WhatsApp",
    status: "Nouveau prospect",
    time: "Il y a 2 min",
    messages: [
      {
        from: "client",
        text: "Bonjour, nous souhaitons activer 8 postes avec un numéro local à Abidjan.",
      },
      {
        from: "agent",
        text: "Bonjour Kouamé ! Votre numéro +225 est prêt en 24h avec essai gratuit de 7 jours.",
      },
    ],
  },
  {
    id: "2",
    contact: "Fatou Diallo",
    company: "Teranga Logistics",
    channel: "Appel HD",
    status: "En cours",
    time: "Il y a 11 min",
    messages: [
      {
        from: "client",
        text: "Appel entrant enregistré (03:42) — Demande d'intégration CRM HubSpot.",
      },
    ],
  },
  {
    id: "3",
    contact: "Aïcha Koné",
    company: "Payme Finance",
    channel: "SMS OTP",
    status: "Qualifié IA",
    time: "Il y a 28 min",
    messages: [
      {
        from: "agent",
        text: "Agent IA : Lead qualifié — 25 utilisateurs, besoin WhatsApp Business + API OTP.",
      },
    ],
  },
];

export function ConsoleDemoPage() {
  const { notify } = useNotify();
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("demo@tooani.com");
  const [password, setPassword] = useState("••••••••");
  const [selectedId, setSelectedId] = useState("1");
  const [reply, setReply] = useState("");
  const [threads, setThreads] = useState(SAMPLE_THREADS);

  useEffect(() => {
    document.title = "Espace Client & Console Démo | Tooani";
  }, []);

  const handleLogin = (ev: FormEvent) => {
    ev.preventDefault();
    setLoggedIn(true);
    notify({
      title: "Connecté à l'espace démo Tooani",
      description: "Explorez les appels, WhatsApp, SMS, CRM et Agents IA.",
    });
  };

  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  const handleSend = (ev: FormEvent) => {
    ev.preventDefault();
    if (!reply.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: [...t.messages, { from: "agent", text: reply.trim() }] }
          : t
      )
    );
    setReply("");
    notify({ title: "Message envoyé via Tooani" });
  };

  if (!loggedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
        <Link
          to="/demo-gratuite"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Retour à la démo gratuite
        </Link>

        <Panel className="w-full max-w-md p-6 sm:p-8 shadow-large">
          <img src="/images/tooani-logo.png" alt="Tooani" className="mx-auto mb-6 h-8" />
          <h1 className="text-center text-2xl font-black text-foreground">
            Connexion à Tooani Pro
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Accédez à votre centre de contact cloud ou testez la console interactive.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <FieldLabel htmlFor="login-email">Email professionnel</FieldLabel>
              <TextField
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel htmlFor="login-pass">Mot de passe</FieldLabel>
              <TextField
                id="login-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" size="lg" className="w-full font-bold">
              Se connecter (Mode Démo)
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link to="/demo-gratuite" className="font-bold text-primary hover:underline">
              Essai gratuit 7 jours
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-primary px-6 py-4 text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/images/tooani-logo-white.png" alt="Tooani" className="h-7" />
            <span className="rounded-full bg-brand-bright px-3 py-0.5 text-xs font-bold text-primary">
              Sandbox Interactive — Essai 7 jours
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Link to="/demo-gratuite">Retour au site</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[240px_320px_1fr]">
        <Panel className="p-4">
          <p className="mb-3 text-xs font-black uppercase text-muted-foreground">Canaux actifs</p>
          <div className="space-y-1.5 text-sm font-semibold">
            {[
              { icon: Phone, label: "Appels (+225 07 78...)" },
              { icon: MessageCircle, label: "WhatsApp Business" },
              { icon: MessageSquare, label: "SMS & OTP" },
              { icon: Mail, label: "Emails" },
              { icon: List, label: "CRM Pipeline" },
              { icon: Bot, label: "Agent IA 24/7" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-lg bg-secondary/50 px-3 py-2.5 text-foreground"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 rounded-xl bg-home-mint p-3 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-primary">
              <Sparkles className="h-4 w-4" /> Agent IA actif
            </p>
            <p className="mt-1 text-muted-foreground">
              Qualification automatique activée sur les appels et WhatsApp.
            </p>
          </div>
        </Panel>

        <Panel className="p-4">
          <p className="mb-3 text-xs font-black uppercase text-muted-foreground">
            Conversations récentes
          </p>
          <div className="space-y-2">
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                  t.id === activeThread.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-primary">{t.channel}</span>
                  <span className="text-muted-foreground">{t.time}</span>
                </div>
                <p className="mt-1 font-bold text-foreground">{t.contact}</p>
                <p className="text-xs text-muted-foreground">{t.company}</p>
              </button>
            ))}
          </div>
        </Panel>

        <Panel className="flex min-h-[460px] flex-col p-5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-black text-foreground">{activeThread.contact}</h2>
              <p className="text-xs text-muted-foreground">
                {activeThread.company} • {activeThread.channel}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-home-mint px-3 py-1 text-xs font-bold text-primary">
                <CheckCircle2 className="h-3.5 w-3.5" /> {activeThread.status}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  notify({
                    title: `Appel sortant vers ${activeThread.contact}`,
                    description: "Ligne locale Abidjan +225 prête (qualité HD).",
                  })
                }
              >
                <PhoneIncoming className="h-4 w-4" /> Appeler
              </Button>
            </div>
          </div>

          <div className="my-4 flex-1 space-y-3 overflow-y-auto">
            {activeThread.messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                  m.from === "agent"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-border pt-4">
            <TextField
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={`Répondre à ${activeThread.contact} via ${activeThread.channel}...`}
            />
            <Button type="submit">
              <Send className="h-4 w-4" /> Envoyer
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
