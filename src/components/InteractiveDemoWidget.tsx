import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  Headphones,
  MessageCircle,
  PhoneCall,
  PhoneMissed,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";

type DemoScenarioId = "ai-copilot" | "whatsapp-momo" | "missed-ussd";

export function InteractiveDemoWidget() {
  const [scenario, setScenario] = useState<DemoScenarioId>("ai-copilot");
  const [step, setStep] = useState(0);
  const [ussdChoice, setUssdChoice] = useState<string | null>(null);

  const switchScenario = (next: DemoScenarioId) => {
    setScenario(next);
    setStep(0);
    setUssdChoice(null);
  };

  return (
    <Panel className="overflow-hidden border-primary/15 bg-card p-6 shadow-large sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-center">
        <div>
          <span className="home-badge">● Démonstration interactive sans inscription</span>
          <h2 className="mt-2 text-2xl font-black text-foreground">
            Testez Noormarket en direct avant de réserver votre démo
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choisissez un scénario pour découvrir l'IA vocale, WhatsApp + Mobile Money ou le rappel
            automatique & USSD.
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0 bg-popover font-bold">
          <Link to="/connexion">
            Ouvrir la console complète <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {[
          { id: "ai-copilot" as const, icon: Bot, label: "1. Copilote IA 3 temps (Appel)" },
          {
            id: "whatsapp-momo" as const,
            icon: CreditCard,
            label: "2. WhatsApp + Wave / Orange Money",
          },
          { id: "missed-ussd" as const, icon: PhoneMissed, label: "3. Appel manqué & USSD *380#" },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = scenario === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchScenario(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-secondary/40 text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {scenario === "ai-copilot" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-primary">
                <PhoneCall className="h-4 w-4 animate-pulse" />
                Appel entrant • +221 77 000 00 01 (Dakar)
              </div>
              <span className="rounded-full bg-home-mint px-2.5 py-0.5 text-xs font-bold text-primary">
                Étape {step + 1}/3
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div
                className={`rounded-lg border p-3.5 text-sm transition ${
                  step === 0 ? "border-primary bg-card shadow-soft" : "border-border opacity-75"
                }`}
              >
                <p className="text-xs font-black uppercase text-primary">
                  Avant l'appel — Contexte CRM
                </p>
                <p className="mt-1 text-foreground">
                  Kouamé Yao (Teranga Distribution) a déjà échangé sur TikTok & WhatsApp pour 12
                  licences Business.
                </p>
              </div>

              {step >= 1 && (
                <div
                  className={`rounded-lg border p-3.5 text-sm transition ${
                    step === 1 ? "border-primary bg-card shadow-soft" : "border-border opacity-75"
                  }`}
                >
                  <p className="text-xs font-black uppercase text-brand-bright">
                    Pendant l'appel — Copilote & Whisper
                  </p>
                  <p className="mt-1 text-foreground">
                    Client : « Est-ce que les appels vers MTN/Orange CI sont inclus ? »
                  </p>
                  <p className="mt-2 rounded-md bg-home-mint p-2 text-xs font-semibold text-primary">
                    Suggestion IA : « Oui, 400 min locales/utilisateur sont incluses dans le plan
                    Business, puis 55 FCFA/min. »
                  </p>
                </div>
              )}

              {step >= 2 && (
                <div className="rounded-lg border border-brand-bright bg-card p-3.5 text-sm shadow-soft">
                  <p className="text-xs font-black uppercase text-primary">
                    Après l'appel — Résumé & CRM auto
                  </p>
                  <p className="mt-1 text-foreground">
                    Transcription sauvegardée • Statut passé à <strong>Qualifié IA</strong> • Devis
                    12 postes envoyé sur WhatsApp automatiquement.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setStep((s) => (s < 2 ? s + 1 : 0))}
              >
                {step < 2 ? "Étape suivante du copilote" : "Rejouer la simulation"}
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-primary/5 p-5">
            <div>
              <div className="flex items-center gap-2 font-bold text-foreground">
                <Headphones className="h-5 w-5 text-primary" />
                Supervision & Qualité d'appel
              </div>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                  Écoute discrète & Chuchotement (*Whisper*) manager
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                  Power Dialer & Click-to-Call en 1 clic
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                  Connecteur MCP compatible Claude & ChatGPT
                </li>
              </ul>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Inclus dans les plans Business, Enterprise & Illimité.
            </p>
          </div>
        </div>
      )}

      {scenario === "whatsapp-momo" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <MessageCircle className="h-4 w-4" />
              Automatisation WhatsApp + Shopify + Mobile Money
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="max-w-[85%] rounded-xl bg-secondary p-3">
                <strong>Fatou (Instagram / WhatsApp) :</strong> Bonjour, je veux valider mon panier
                #CMD-4899 (95 000 FCFA).
              </div>
              <div className="ml-auto max-w-[85%] rounded-xl bg-primary p-3 text-primary-foreground">
                <strong>Agent IA Noormarket :</strong> Voici votre lien sécurisé Wave / Orange Money.
                Dès validation, la livraison Dakar 24h est confirmée !
              </div>
              {step >= 1 && (
                <div className="rounded-xl border border-brand-bright/40 bg-home-mint p-3 text-xs font-bold text-primary">
                  ✓ Paiement Wave de 95 000 FCFA confirmé • Reçu PDF envoyé sur WhatsApp + SMS OTP
                  de suivi #CMD-4899 déclenché !
                </div>
              )}
            </div>
            <div className="mt-4">
              <Button type="button" size="sm" onClick={() => setStep(step === 0 ? 1 : 0)}>
                {step === 0 ? "Simuler le paiement Wave" : "Réinitialiser"}
              </Button>
            </div>
          </div>

          <div className="rounded-xl bg-primary/5 p-5">
            <p className="font-bold text-foreground">Canaux sociaux & E-commerce</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                WhatsApp, Instagram DM, TikTok & Messenger réunis
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                Relance automatique des paniers Shopify & WooCommerce
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-bright" />
                Encaissement Wave, Orange Money & MTN MoMo
              </li>
            </ul>
          </div>
        </div>
      )}

      {scenario === "missed-ussd" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-foreground">
              <PhoneMissed className="h-4 w-4 text-destructive" />
              Rappel auto sur appel manqué
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Lorsqu'un client appelle pendant un pic d'activité, Noormarket déclenche en 5 secondes un
              message WhatsApp + transfert à l'Agent IA.
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-4"
              onClick={() => setStep(step === 0 ? 1 : 0)}
            >
              {step === 0 ? "Simuler un appel manqué" : "Réinitialiser"}
            </Button>
            {step >= 1 && (
              <div className="mt-3 rounded-lg border border-brand-bright/40 bg-home-mint p-3 text-xs font-semibold text-primary">
                <Sparkles className="mb-1 inline h-3.5 w-3.5" /> WhatsApp envoyé à +221 77 000… :
                « Désolé d'avoir manqué votre appel ! Souhaitez-vous parler à notre Agent IA ou
                être rappelé dans 5 min ? »
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-home-navy p-5 text-primary-foreground">
            <p className="flex items-center gap-2 text-xs font-bold uppercase text-brand-bright">
              <Smartphone className="h-4 w-4" />
              Simulateur USSD *380# (Sans Internet)
            </p>
            <div className="mt-3 rounded-lg bg-black/30 p-3 font-mono text-xs leading-relaxed">
              {ussdChoice === null && (
                <>
                  <p>Bienvenue chez Noormarket Sénégal (*380#)</p>
                  <p className="mt-1">1. Suivre ma commande</p>
                  <p>2. Payer par Mobile Money</p>
                  <p>3. Recevoir 500 FCFA Airtime démo</p>
                </>
              )}
              {ussdChoice === "1" && (
                <p>Commande #CMD-4821 : En cours de livraison à Dakar-Plateau. Livreur : +221 77…</p>
              )}
              {ussdChoice === "2" && (
                <p>Entrez votre code PIN Wave/OM pour valider 10 500 FCFA.</p>
              )}
              {ussdChoice === "3" && (
                <p>Crédit Airtime de 500 FCFA envoyé sur votre numéro avec succès !</p>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["1", "2", "3"].map((opt) => (
                <Button
                  key={opt}
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setUssdChoice(opt)}
                >
                  Taper {opt}
                </Button>
              ))}
              {ussdChoice !== null && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-primary-foreground/30 bg-transparent text-primary-foreground"
                  onClick={() => setUssdChoice(null)}
                >
                  Menu *380#
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
