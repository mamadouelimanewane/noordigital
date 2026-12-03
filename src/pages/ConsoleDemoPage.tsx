import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  Inbox,
  PhoneCall,
  Plug,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { FieldLabel, TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import {
  ChannelType,
  DialerLead,
  INITIAL_DIALER_LEADS,
  INITIAL_MM_TXS,
  INITIAL_QUEUE_AGENTS,
  INITIAL_THREADS,
  INTEGRATIONS_CATALOG,
  IntegrationItem,
  MobileMoneyTx,
  UnifiedThread,
} from "@/data/workspaceSeed";
import { UnifiedInboxView } from "@/components/console/UnifiedInboxView";
import { PowerDialerView } from "@/components/console/PowerDialerView";
import { HybridQueueView } from "@/components/console/HybridQueueView";
import { AfricaHubView } from "@/components/console/AfricaHubView";
import { IntegrationsMcpView } from "@/components/console/IntegrationsMcpView";

type ConsoleTab = "inbox" | "dialer" | "queue" | "africa" | "mcp";

export function ConsoleDemoPage() {
  const { notify } = useNotify();
  const location = useLocation();
  const [loggedIn, setLoggedIn] = useState(location.pathname === "/console");
  const [email, setEmail] = useState("demo@tooani.com");
  const [password, setPassword] = useState("••••••••");
  const [activeTab, setActiveTab] = useState<ConsoleTab>("inbox");

  const [threads, setThreads] = useState<UnifiedThread[]>(INITIAL_THREADS);
  const [leads, setLeads] = useState<DialerLead[]>(INITIAL_DIALER_LEADS);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INTEGRATIONS_CATALOG);
  const [transactions, setTransactions] = useState<MobileMoneyTx[]>(INITIAL_MM_TXS);

  useEffect(() => {
    document.title = "Console Omnicanale & IA | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  const handleLogin = (ev: FormEvent) => {
    ev.preventDefault();
    setLoggedIn(true);
    notify({
      title: "Connecté à la console omnicanale Noormarket",
      description: "Fil unique, Power Dialer, IA 3 temps, USSD, Mobile Money & MCP actifs.",
    });
  };

  const handleAddMessage = (
    threadId: string,
    channel: ChannelType,
    text: string,
    sender: "agent" | "ia" | "system" = "agent",
    meta?: string
  ) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(
      2,
      "0"
    )}`;
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const channelsUsed = t.channelsUsed.includes(channel)
          ? t.channelsUsed
          : [...t.channelsUsed, channel];
        return {
          ...t,
          channelsUsed,
          lastActivity: "À l'instant",
          messages: [
            ...t.messages,
            { id: `msg-${Date.now()}`, sender, channel, text, time, meta },
          ],
        };
      })
    );
  };

  const handleGenerateSummary = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              status: "Qualifié IA",
              aiAfterSummary: `Résumé IA (${t.messages.length} échanges) : Besoin confirmé pour ${t.company} (${t.dealValue}). Fiche HubSpot mise à jour et rappel programmé.`,
            }
          : t
      )
    );
    notify({
      title: "Résumé IA généré & CRM synchronisé",
      description: "Le compte-rendu et le statut du prospect ont été mis à jour.",
    });
  };

  const handleSendPaymentLink = (threadId: string, provider: "Wave" | "Orange Money") => {
    const target = threads.find((t) => t.id === threadId);
    if (!target) return;
    const amount = target.shopifyOrder?.total ?? "17 000 FCFA";
    handleAddMessage(
      threadId,
      "whatsapp",
      `Lien de paiement ${provider} (${amount}) envoyé à ${target.contact}.`,
      "agent",
      `Paiement ${provider}`
    );
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: "Paiement Mobile Money",
        provider,
        recipient: `${target.contact} (${target.phone})`,
        amount,
        status: "Confirmé",
        time: "À l'instant",
      },
      ...prev,
    ]);
    notify({
      title: `Lien ${provider} envoyé & enregistré`,
      description: `${amount} pour ${target.contact}`,
    });
  };

  const handleTriggerAbandonedCart = () => {
    const abandoned = threads.filter((t) => t.shopifyOrder?.status === "Panier abandonné");
    abandoned.forEach((t) => {
      handleAddMessage(
        t.id,
        "whatsapp",
        `Relance automatique Shopify/WooCommerce : Finalisez votre commande ${t.shopifyOrder?.orderId} (${t.shopifyOrder?.total}) via Wave en 1 clic.`,
        "ia",
        "Trigger Panier Abandonné"
      );
    });
    notify({
      title: "Relances paniers abandonnés envoyées",
      description: `${abandoned.length} client(s) contacté(s) sur WhatsApp avec lien Mobile Money.`,
    });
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

        <Panel className="w-full max-w-md p-6 shadow-large sm:p-8">
          <img src="/images/noormarket-logo.svg" alt="Noormarket" className="mx-auto mb-6 h-8" />
          <h1 className="text-center text-2xl font-black text-foreground">
            Connexion à Noormarket Pro
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Accédez à votre centre de contact omnicanal (Appels, WhatsApp, TikTok, IA, USSD &
            Mobile Money).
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
              Se connecter à la console
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-3 w-full font-bold"
            onClick={() => setLoggedIn(true)}
          >
            <Sparkles className="h-4 w-4 text-primary" /> Entrer sans compte (Mode Démo)
          </Button>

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
      <header className="border-b border-border bg-primary px-4 py-3.5 text-primary-foreground sm:px-6">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/">
              <img src="/images/noormarket-logo-white.svg" alt="Noormarket" className="h-7" />
            </Link>
            <span className="rounded-full bg-brand-bright px-3 py-0.5 text-xs font-bold text-primary">
              Workspace Omnicanal & IA — Démo complète
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Link to="/integrations">+250 Intégrations</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Link to="/demo-gratuite">Retour à la démo</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
        {/* Top Module Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            {
              id: "inbox" as const,
              icon: Inbox,
              label: "Fil Unifié & Copilote IA",
            },
            {
              id: "dialer" as const,
              icon: PhoneCall,
              label: "Power Dialer & Appels manqués",
            },
            {
              id: "queue" as const,
              icon: Bot,
              label: "File Hybride Humain + IA",
            },
            {
              id: "africa" as const,
              icon: Smartphone,
              label: "USSD *380#, Wave & Airtime",
            },
            {
              id: "mcp" as const,
              icon: Plug,
              label: "Connecteur MCP & E-commerce",
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-soft"
                    : "border-border bg-card text-foreground hover:bg-secondary/60"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "inbox" && (
          <UnifiedInboxView
            threads={threads}
            onAddMessage={handleAddMessage}
            onGenerateSummary={handleGenerateSummary}
            onSendPaymentLink={handleSendPaymentLink}
          />
        )}

        {activeTab === "dialer" && (
          <PowerDialerView
            leads={leads}
            onUpdateLeadStatus={(id, status) =>
              setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
            }
          />
        )}

        {activeTab === "queue" && <HybridQueueView agents={INITIAL_QUEUE_AGENTS} />}

        {activeTab === "africa" && (
          <AfricaHubView
            transactions={transactions}
            onAddTransaction={(tx) =>
              setTransactions((prev) => [
                { ...tx, id: `tx-${Date.now()}`, time: "À l'instant" },
                ...prev,
              ])
            }
          />
        )}

        {activeTab === "mcp" && (
          <IntegrationsMcpView
            integrations={integrations}
            threads={threads}
            onToggleIntegration={(id) =>
              setIntegrations((prev) =>
                prev.map((it) => (it.id === id ? { ...it, connected: !it.connected } : it))
              )
            }
            onTriggerAbandonedCart={handleTriggerAbandonedCart}
          />
        )}
      </div>
    </div>
  );
}
