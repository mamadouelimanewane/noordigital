import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  Coins,
  Database,
  Headphones,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel, PanelBody } from "@/components/ui/Surface";
import { Footer, Header } from "@/components/SiteChrome";

const PLANS = [
  {
    name: "Basic",
    description: "Téléphonie cloud simple, flexible et adaptée aux besoins de votre entreprise.",
    monthlyPrice: "10 500",
    yearlyPrice: "105 000",
    periodMonthly: "/ mois / utilisateur",
    periodYearly: "/ an / utilisateur",
    minutes: "250 minutes incluses",
    features: [
      "1 numéro local mobile & fixe",
      "Portabilité de numéro",
      "Statistiques des appels",
      "Appels illimités vers utilisateurs",
      "Enregistrement audio",
      "Écoute, chuchotement et intervention",
      "Transfert d’appel vers un collègue",
      "Support 7j/7",
    ],
    cta: "Essayer gratuitement",
    href: "/demo-gratuite",
    icon: PhoneCall,
  },
  {
    name: "Business",
    description: "Une solution connectée pour améliorer la qualité de vos échanges.",
    monthlyPrice: "17 000",
    yearlyPrice: "170 000",
    periodMonthly: "/ mois / utilisateur",
    periodYearly: "/ an / utilisateur",
    minutes: "400 minutes incluses",
    popular: true,
    features: [
      "Tout dans Basic",
      "Clic to call",
      "Historique des appels",
      "Intégration CRM",
      "Files d’attente",
      "Bouton d’appel web ou application",
      "SVI multi-niveau",
      "Groupes d’appels",
      "Marketplace",
      "Visioconférence",
    ],
    cta: "Essayer gratuitement",
    href: "/demo-gratuite",
    icon: Users,
  },
  {
    name: "Enterprise",
    description: "Des fonctionnalités avancées pour piloter votre centre de contact.",
    monthlyPrice: "26 000",
    yearlyPrice: "260 000",
    periodMonthly: "/ mois / utilisateur",
    periodYearly: "/ an / utilisateur",
    minutes: "1 000 minutes incluses",
    features: [
      "Tout dans Business",
      "Analyse des appels",
      "CRM Noormarket",
      "Campagne WhatsApp Business",
      "Campagnes d’appels vocaux",
      "Transcription des appels",
      "Numéros virtuels internationaux",
      "API complète",
      "Support prioritaire 24h/24, 7j/7",
      "Formation personnalisée",
    ],
    cta: "Essayer gratuitement",
    href: "/demo-gratuite",
    icon: BarChart3,
  },
  {
    name: "Illimité",
    description: "Pour les centres d’appels et les équipes avec un fort volume de communication.",
    monthlyPrice: "45 000",
    yearlyPrice: "450 000",
    periodMonthly: "/ mois / utilisateur",
    periodYearly: "/ an / utilisateur",
    minutes: "Minutes illimitées",
    features: [
      "Tout dans Enterprise",
      "Appels entrants et sortants illimités",
      "Agent IA vocal avancé",
      "Supervision du centre en temps réel",
      "Rapports et tableaux de bord personnalisés",
      "Intégration CRM entreprise",
      "Numéros dédiés multi-pays",
      "SLA garanti 99,9 %",
      "Responsable de compte dédié",
      "Accompagnement et formation inclus",
    ],
    cta: "Contacter les ventes",
    href: "/contact",
    icon: Building2,
  },
];

const ADDONS = [
  {
    name: "CRM intégré",
    priceMonthly: "3 000 FCFA",
    priceYearly: "24 000 FCFA",
    description: "Gestion complète de la relation client.",
    icon: Database,
  },
  {
    name: "Campagne WhatsApp Business",
    priceMonthly: "2 250 FCFA",
    priceYearly: "18 000 FCFA",
    description: "Automatisez vos échanges sur WhatsApp.",
    icon: MessageSquare,
  },
  {
    name: "Campagne SMS Marketing",
    priceMonthly: "1 500 FCFA",
    priceYearly: "12 000 FCFA",
    description: "Programmez et suivez vos campagnes SMS.",
    icon: Bot,
  },
];

const TARIFS_FAQ = [
  {
    question: "Puis-je changer de plan en cours de mois ?",
    answer:
      "Oui, à tout moment. En cas de passage à une offre supérieure, la différence est facturée au prorata des jours restants. Pour une offre inférieure, le changement prend effet au prochain renouvellement mensuel.",
  },
  {
    question: "Que se passe-t-il si je dépasse mes minutes incluses ?",
    answer:
      "Vos appels ne sont pas coupés. Contactez-nous pour connaître le tarif applicable aux minutes locales hors forfait au Sénégal. Des packs de minutes supplémentaires sont aussi disponibles à tarifs dégressifs.",
  },
  {
    question: "Y a-t-il un engagement de durée ?",
    answer:
      "Non. Noormarket fonctionne en mensuel sans engagement. L’option annuelle vous fait économiser 17 %, avec une résiliation possible sans frais.",
  },
  {
    question: "Quels moyens de paiement acceptez-vous ?",
    answer:
      "Le règlement de vos abonnements est effectué en FCFA. Notre équipe vous présente les moyens disponibles lors de l’activation de votre compte.",
  },
  {
    question: "Proposez-vous une période d’essai ?",
    answer:
      "Oui. Vous pouvez essayer Noormarket gratuitement pendant 7 jours avant de choisir votre offre.",
  },
];

export function TarifsPage() {
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = "Tarifs Téléphonie Cloud - Plans dès 10 500 FCFA/mois | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20">
        <section className="relative overflow-hidden bg-primary py-12 text-primary-foreground sm:py-16">
          <div className="mx-auto grid max-w-[1500px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 xl:px-12">
            <div>
              <p className="text-xs font-black uppercase text-brand-bright">
                Des tarifs simples et transparents
              </p>
              <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.08] sm:text-5xl lg:text-6xl">
                Des offres adaptées à la croissance de{" "}
                <span className="text-brand-bright">votre entreprise</span>
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-relaxed text-primary-foreground/75 sm:text-lg">
                Choisissez les outils dont votre équipe a besoin pour communiquer, vendre et mieux
                servir vos clients.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold">
                {["Sans engagement", "Paiement en FCFA", "Activation accompagnée"].map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-brand-bright" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto hidden h-64 w-full max-w-lg lg:block" aria-hidden="true">
              <p className="home-script absolute top-3 left-2 rotate-[-6deg] text-2xl text-primary-foreground">
                Plus de conversations.
                <br />
                Plus d’opportunités !
              </p>
              <div className="bg-home-navy absolute right-10 bottom-0 h-56 w-44 rotate-[-4deg] rounded-[2rem] border-[7px] border-primary-foreground/15 p-4 shadow-large">
                <div className="mx-auto h-1 w-12 rounded-full bg-primary-foreground/20" />
                <p className="mt-12 text-center text-xs text-primary-foreground/65">Appel entrant</p>
                <p className="mt-2 text-center text-sm font-bold">Client potentiel</p>
                <div className="mt-8 flex justify-center gap-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive">
                    <PhoneCall className="h-5 w-5 rotate-[135deg]" />
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-bright">
                    <PhoneCall className="h-5 w-5" />
                  </span>
                </div>
              </div>
              <div className="text-home-navy absolute bottom-10 left-16 rounded-lg bg-popover px-4 py-3 text-center shadow-medium">
                <strong className="block text-xl">+ d’appels</strong>
                <span className="text-xs text-muted-foreground">mieux qualifiés</span>
              </div>
              <div className="text-home-navy absolute right-0 bottom-0 flex items-center gap-2 rounded-lg bg-popover px-3 py-2 text-xs font-bold shadow-medium">
                <CheckCircle2 className="h-5 w-5 text-brand-bright" />
                Suivi dans le CRM
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div
              className="mx-auto mb-10 flex w-fit items-center rounded-full bg-primary/10 p-1"
              role="group"
              aria-label="Période de facturation"
            >
              <Button
                type="button"
                size="sm"
                variant={annual ? "ghost" : "default"}
                className="rounded-full px-7"
                onClick={() => setAnnual(false)}
              >
                Mensuel
              </Button>
              <Button
                type="button"
                size="sm"
                variant={annual ? "default" : "ghost"}
                className="rounded-full px-7"
                onClick={() => setAnnual(true)}
              >
                Annuel <span className="ml-2 text-xs text-brand-bright">−17 %</span>
              </Button>
            </div>

            <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
              {PLANS.map((plan) => {
                const Icon = plan.icon;
                return (
                  <Panel
                    key={plan.name}
                    className={`relative flex h-full flex-col overflow-visible rounded-lg border transition-shadow hover:shadow-lg ${
                      plan.popular ? "border-brand-bright shadow-medium" : "border-border"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3 right-4 rounded-full bg-brand-bright px-3 py-1 text-xs font-black text-primary-foreground">
                        Le plus choisi
                      </span>
                    )}
                    <PanelBody className="flex h-full flex-col p-5 sm:p-6">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-brand-bright">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h2 className="mt-5 text-2xl font-black text-home-navy">{plan.name}</h2>
                      <p className="mt-2 min-h-[42px] text-sm text-muted-foreground">
                        {plan.description}
                      </p>
                      <div className="mt-5 border-y border-border py-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-black text-home-navy">
                            {annual ? plan.yearlyPrice : plan.monthlyPrice}
                          </span>
                          <span className="text-sm font-bold text-primary">FCFA</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {annual ? plan.periodYearly : plan.periodMonthly}
                        </p>
                        <p className="mt-2 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                          {plan.minutes}
                        </p>
                      </div>

                      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" />
                            <span className="text-foreground">{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        asChild
                        variant={plan.popular ? "default" : "outline"}
                        className="mt-6 w-full font-bold"
                      >
                        <Link to={plan.href}>
                          {plan.cta} <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </PanelBody>
                  </Panel>
                );
              })}
            </div>

            <Link
              to="/tarifs-credits"
              className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-soft transition hover:shadow-medium sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-brand-bright">
                  <Coins className="h-6 w-6" />
                </span>
                <span>
                  <strong className="block text-base text-home-navy">
                    Crédits de communication rechargeables
                  </strong>
                  <span className="text-sm text-muted-foreground">
                    Ajoutez des minutes et adaptez votre consommation à votre activité.
                  </span>
                </span>
              </div>
              <span className="flex shrink-0 items-center gap-2 text-sm font-black text-primary">
                Voir les tarifs des crédits <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>

        <section className="bg-muted/30 py-14 sm:py-20">
          <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <h2 className="text-3xl font-black text-home-navy sm:text-4xl">
              Des options à la carte
            </h2>
            <p className="mt-2 text-muted-foreground">
              Complétez votre offre avec les services adaptés à vos usages.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {ADDONS.map((addon) => {
                const Icon = addon.icon;
                return (
                  <Panel
                    key={addon.name}
                    className="rounded-lg border-border transition-shadow hover:shadow-lg"
                  >
                    <PanelBody className="flex gap-4 p-5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-brand-bright">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-black text-home-navy">{addon.name}</h3>
                        <p className="mt-1 text-sm font-bold text-primary">
                          {annual ? addon.priceYearly : addon.priceMonthly}{" "}
                          <span className="font-normal text-muted-foreground">
                            {annual ? "/ an / utilisateur" : "/ mois / utilisateur"}
                          </span>
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                          {addon.description}
                        </p>
                      </div>
                    </PanelBody>
                  </Panel>
                );
              })}
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="flex gap-4 rounded-lg border border-border bg-card p-5">
                <Sparkles className="h-6 w-6 shrink-0 text-brand-bright" />
                <div>
                  <h3 className="font-black text-home-navy">Pack marketing complet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    CRM + WhatsApp + SMS : 15 % d’économie sur le pack complet.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 rounded-lg border border-border bg-card p-5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-brand-bright" />
                <div>
                  <h3 className="font-black text-home-navy">Essai gratuit</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Testez gratuitement les fonctionnalités disponibles pendant 7 jours.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto grid max-w-[1500px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 xl:px-12">
            <div>
              <h2 className="text-3xl font-black text-home-navy sm:text-4xl">
                Questions fréquentes
              </h2>
              <div className="mt-6 w-full space-y-3">
                {TARIFS_FAQ.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question} className="rounded-lg border border-border px-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-sm font-bold text-home-navy"
                      >
                        {faq.question}
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-4 text-sm leading-relaxed text-muted-foreground">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative min-h-[380px] overflow-hidden rounded-lg bg-primary/10 p-7 sm:p-10">
              <p className="text-xs font-black uppercase text-brand-bright">
                Besoin d’un accompagnement ?
              </p>
              <h2 className="mt-3 max-w-md text-3xl font-black text-home-navy sm:text-4xl">
                Notre équipe est là pour vous aider
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
                Échangez avec un conseiller pour trouver l’offre la plus adaptée à vos besoins.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild className="rounded-md">
                  <Link to="/contact">
                    Nous contacter <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-md bg-popover">
                  <Link to="/demo-gratuite">Demander une démo</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-5 text-xs font-bold text-primary">
                <span className="flex items-center gap-2">
                  <Headphones className="h-4 w-4 text-brand-bright" />
                  Réponse rapide
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-bright" />
                  Conseils personnalisés
                </span>
              </div>
              <img
                src="/images/home-support.jpg"
                alt="Conseillère Noormarket"
                className="absolute right-0 bottom-0 hidden h-[76%] w-auto rounded-tl-2xl object-cover object-top sm:block"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
