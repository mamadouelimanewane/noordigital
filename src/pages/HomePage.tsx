import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Clock,
  Clock3,
  Earth,
  Headphones,
  Lightbulb,
  List,
  LockKeyhole,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Phone,
  Puzzle,
  Quote,
  Sparkles,
  TrendingUp,
  Users,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Footer, Header } from "@/components/SiteChrome";

const TRUST_COMPANIES = [
  { name: "Legafrik", image: "/images/legafrik.png" },
  { name: "Molo Molo Pay", image: "/images/molo-molo-pay.png" },
  { name: "Payme Finance", image: "/images/payme.png" },
  { name: "EasyTransfert", image: "/images/easy-transfert.png" },
  { name: "Moja Ride", image: "/images/moja-ride.png" },
  { name: "Jèko", image: "/images/jeko.png" },
];

const HERO_PILLARS = [
  {
    icon: Earth,
    title: "Conçu pour l'Afrique",
    detail: "Des solutions adaptées à votre marché.",
  },
  {
    icon: LockKeyhole,
    title: "Fiable et sécurisé",
    detail: "Une infrastructure robuste et conforme.",
  },
  {
    icon: Clock,
    title: "Simple à utiliser",
    detail: "Une interface intuitive pour vos équipes.",
  },
  {
    icon: Headphones,
    title: "Support local",
    detail: "Une équipe disponible et réactive.",
  },
];

const SHOWCASE_TABS = [
  {
    id: "appels",
    theme: "product-showcase-call",
    label: "Appels",
    tabDetail: "Téléphonie cloud",
    eyebrow: "Une plateforme tout-en-un",
    icon: Phone,
    headlineLead: "Des appels plus intelligents",
    headlineAccent: "pour plus d’opportunités",
    description:
      "Passez, recevez et gérez vos appels professionnels depuis une seule interface. Noormarket centralise vos échanges et simplifie le suivi de chaque opportunité.",
    panelLead: "Des appels plus intelligents pour",
    panelAccent: "plus d’opportunités",
    panelDescription:
      "Passez et recevez vos appels professionnels depuis une seule interface. Attribuez des numéros locaux, enregistrez les conversations et retrouvez leur historique.",
    benefits: [
      "Disponibilité des numéros locaux sur demande",
      "Appels entrants et sortants",
      "Enregistrement et transcription",
      "Intégration avec votre CRM",
    ],
    highlight: "Plus que des appels, des opportunités !",
    reassuranceTitle: "Une téléphonie conçue pour les entreprises africaines",
    reassuranceText: "Fiable, simple à utiliser et adaptée à vos réalités.",
    image: "/images/visuel-appels.png",
    imageAlt: "Journal d’appels et appel en cours dans Noormarket",
  },
  {
    id: "whatsapp",
    theme: "product-showcase-whatsapp",
    label: "WhatsApp",
    tabDetail: "Business API",
    eyebrow: "WhatsApp Business API",
    icon: MessageCircle,
    headlineLead: "Des conversations WhatsApp",
    headlineAccent: "pour plus de clients et plus de ventes",
    description:
      "Centralisez vos échanges WhatsApp, automatisez vos réponses et transformez chaque conversation en opportunité depuis une interface unique.",
    panelLead: "WhatsApp Business pour des échanges",
    panelAccent: "plus efficaces",
    panelDescription:
      "Communiquez avec vos clients depuis une seule plateforme. Envoyez des messages ciblés, automatisez vos réponses et suivez toutes vos conversations.",
    benefits: [
      "Numéro WhatsApp Business",
      "Messages en masse et ciblés",
      "Réponses automatiques",
      "Intégration avec votre CRM",
      "Statistiques et rapports",
    ],
    highlight: "Plus que des messages, des opportunités !",
    reassuranceTitle: "Un canal incontournable en Afrique",
    reassuranceText: "Avec Noormarket, transformez chaque conversation en opportunité.",
    image: "/images/visuel-whatsapp.png",
    imageAlt: "Conversations WhatsApp Business centralisées dans Noormarket",
  },
  {
    id: "sms",
    theme: "product-showcase-sms",
    label: "SMS",
    tabDetail: "Campagnes & OTP",
    eyebrow: "SMS professionnel",
    icon: MessageSquare,
    headlineLead: "Des campagnes SMS pour",
    headlineAccent: "informer, engager et booster vos ventes",
    description:
      "Envoyez des SMS en masse, automatisez vos communications et suivez vos campagnes depuis une solution adaptée aux entreprises africaines.",
    panelLead: "SMS professionnel pour une communication",
    panelAccent: "plus efficace",
    panelDescription:
      "Informez vos clients, envoyez des notifications et lancez des campagnes SMS ciblées depuis une solution simple et fiable.",
    benefits: [
      "Envoi de SMS en masse",
      "SMS transactionnels & OTP",
      "Personnalisation des messages",
      "Planification des campagnes",
      "Rapports en temps réel",
    ],
    highlight: "Plus que des messages, des opportunités !",
    reassuranceTitle: "Une solution SMS fiable en Afrique",
    reassuranceText: "Des campagnes rapides à préparer et simples à suivre.",
    image: "/images/visuel-sms.png",
    imageAlt: "Campagnes SMS et aperçu mobile dans Noormarket",
  },
  {
    id: "crm",
    theme: "product-showcase-crm",
    label: "CRM",
    tabDetail: "Vos clients au centre",
    eyebrow: "CRM",
    icon: List,
    headlineLead: "Un CRM simple et puissant",
    headlineAccent: "pour gérer vos clients et vos opportunités",
    description:
      "Centralisez vos contacts, suivez vos opportunités et pilotez votre activité commerciale avec un CRM adapté aux entreprises africaines.",
    panelLead: "Un CRM conçu pour la croissance de",
    panelAccent: "votre entreprise",
    panelDescription:
      "Centralisez vos contacts, accélérez vos ventes et améliorez la relation client grâce à un CRM simple, intuitif et puissant.",
    benefits: [
      "Gestion des contacts 360°",
      "Suivi des opportunités",
      "Historique des conversations",
      "Tâches et rappels automatiques",
      "Tableaux de bord et rapports",
    ],
    highlight: "Plus que des contacts, des clients fidèles !",
    reassuranceTitle: "Une solution CRM pensée pour l’Afrique",
    reassuranceText: "Simple, flexible et adaptée aux besoins des PME africaines.",
    image: "/images/visuel-crm.png",
    imageAlt: "Contacts et opportunités dans le CRM Noormarket",
  },
  {
    id: "agents-ia",
    theme: "product-showcase-agent",
    label: "Agents IA",
    tabDetail: "Toujours disponibles",
    eyebrow: "Agents IA",
    icon: Bot,
    headlineLead: "Des agents IA qui travaillent pour vous,",
    headlineAccent: "24h/24 et 7j/7",
    description:
      "Automatisez vos appels, qualifiez vos prospects et répondez aux questions de vos clients avec des agents IA intégrés à vos outils.",
    panelLead: "Un agent IA pour chaque besoin de",
    panelAccent: "votre entreprise",
    panelDescription:
      "Recevez, qualifiez et convertissez vos appels automatiquement grâce à des agents IA vocaux intégrés à votre CRM.",
    benefits: [
      "Répond aux appels 24h/24",
      "Qualifie les prospects",
      "Prend des rendez-vous",
      "Répond aux questions fréquentes",
      "S’intègre à votre CRM",
    ],
    highlight: "Plus qu’un assistant, un véritable commercial !",
    reassuranceTitle: "Des agents IA adaptés à vos métiers",
    reassuranceText: "Noormarket vous propose des agents IA personnalisés selon vos besoins.",
    image: "/images/visuel-agents-ia.png",
    imageAlt: "Agent IA vocal Noormarket et automatisation multicanale",
  },
];

const INDUSTRY_CARDS = [
  {
    image: "/images/home-sales.jpg",
    icon: BarChart3,
    title: "Ventes & Prospection",
    text: "Contactez plus de prospects et convertissez plus.",
    href: "/solutions",
  },
  {
    image: "/images/home-support.jpg",
    icon: Headphones,
    title: "Support client",
    text: "Répondez plus vite et offrez une meilleure expérience.",
    href: "/solutions",
  },
  {
    image: "/images/home-contact-center.jpg",
    icon: Bot,
    title: "Centre de contact",
    text: "Gérez vos appels et messages à grande échelle.",
    href: "/solutions",
  },
  {
    image: "/images/home-finance.jpg",
    icon: Megaphone,
    title: "Notifications & OTP",
    text: "Sécurisez vos transactions avec des envois fiables.",
    href: "/solutions",
  },
  {
    image: "/images/home-retail.jpg",
    icon: Puzzle,
    title: "Intégrations",
    text: "Connectez Noormarket à vos outils (CRM, Helpdesk, etc.)",
    href: "/produits/crm",
  },
];

const CASE_STUDIES = [
  {
    company: "Payme Finance",
    logo: "/images/payme.png",
    image: "/images/home-payme-case.jpg",
    title: "Comment Payme Finance centralise ses échanges avec Noormarket ?",
    text: "Payme Finance réunit ses appels et ses échanges WhatsApp dans son processus commercial pour suivre les prospects et leurs demandes.",
    quote:
      "Noormarket nous a permis de mieux gérer nos prospects et d'offrir une expérience client plus rapide et plus fluide.",
    metrics: [
      { icon: TrendingUp, label: "Centralisé", sub: "appels et WhatsApp" },
      { icon: UsersRound, label: "Partagé", sub: "historique des échanges" },
      { icon: Clock3, label: "Suivi", sub: "des prospects" },
    ],
  },
  {
    company: "EasyTransfert",
    logo: "/images/easy-transfert.png",
    image: "/images/home-easytransfer-case.jpg",
    title: "Comment EasyTransfert fluidifie ses échanges avec Noormarket ?",
    text: "EasyTransfert réunit ses notifications, ses confirmations et ses échanges clients dans Noormarket pour accompagner chaque transfert plus efficacement.",
    quote:
      "Une communication centralisée aide nos équipes à suivre les demandes et à informer les clients plus rapidement.",
    metrics: [
      { icon: TrendingUp, label: "Centralisé", sub: "suivi des transferts" },
      { icon: UsersRound, label: "Réactif", sub: "notifications clients" },
      { icon: Clock3, label: "Sécurisé", sub: "confirmations et OTP" },
    ],
  },
];

export function HomePage() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [caseIdx, setCaseIdx] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "CRM Cloud + Centre de Contact Virtuel pour PME Afrique | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  const currentTab = SHOWCASE_TABS[activeTabIdx] ?? SHOWCASE_TABS[0];
  const currentCase = CASE_STUDIES[caseIdx] ?? CASE_STUDIES[0];

  const handleTabKeyDown = (ev: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (ev.key === "ArrowRight") next = (idx + 1) % SHOWCASE_TABS.length;
    else if (ev.key === "ArrowLeft") next = (idx - 1 + SHOWCASE_TABS.length) % SHOWCASE_TABS.length;
    else if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = SHOWCASE_TABS.length - 1;
    else return;
    ev.preventDefault();
    setActiveTabIdx(next);
    tabRefs.current[next]?.focus();
  };

  const scrollCarousel = (dir: number) => {
    carouselRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  const toggleCase = () => setCaseIdx((prev) => (prev + 1) % CASE_STUDIES.length);

  return (
    <div className="min-h-screen bg-card">
      <Header dark />

      <main>
        {/* Dark Hero */}
        <section className="overflow-hidden bg-card pt-20">
          <div className="home-hero-dark">
            <div className="mx-auto grid min-h-[640px] max-w-[1500px] items-center gap-10 px-5 pt-12 pb-10 sm:px-8 lg:grid-cols-[0.76fr_1.24fr] lg:gap-4 lg:px-10 lg:pt-8 lg:pb-0 xl:px-12">
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary-light/60 px-4 py-2 text-xs font-bold text-primary-foreground sm:text-sm">
                  <Sparkles className="h-4 w-4 text-brand-bright" />
                  L’IA au service des entreprises africaines
                </div>
                <h1 className="mt-6 max-w-[670px] text-4xl font-black leading-[1.06] text-primary-foreground sm:text-5xl lg:text-[3.35rem]">
                  La plateforme qui transforme chaque conversation{" "}
                  <span className="text-brand-bright">en opportunité</span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
                  Appels, WhatsApp, SMS, CRM et agents IA réunis dans une seule plateforme pour
                  aider les entreprises africaines à mieux vendre, mieux servir et grandir plus
                  vite.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    className="home-primary-cta h-12 rounded-lg px-7 text-base font-bold"
                  >
                    <Link to="/demo-gratuite">
                      Démarrer gratuitement <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
                  {["Activation en quelques minutes", "Support local en Afrique"].map((item) => (
                    <span
                      key={item}
                      className="flex items-center gap-1.5 text-xs text-primary-foreground/75"
                    >
                      <span className="home-reassurance-check">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative min-w-0 self-end lg:-mr-10 xl:-mr-12">
                <img
                  src="/images/noormarket-home-hero-transparent.png"
                  alt="Une entrepreneure utilisant Noormarket avec les canaux d’appel, WhatsApp, SMS, email et agent IA"
                  className="h-auto w-full object-contain object-bottom"
                  width={1136}
                  height={758}
                />
              </div>
            </div>
          </div>

          {/* Trust Logos */}
          <div className="border-b border-border bg-popover">
            <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 xl:px-12">
              <aside aria-label="Entreprises qui font confiance à Noormarket">
                <p className="mb-4 text-sm font-semibold text-muted-foreground">
                  Ils nous font confiance
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  {TRUST_COMPANIES.map((c) => (
                    <img
                      key={c.name}
                      src={c.image}
                      alt={`Logo ${c.name}`}
                      className="h-9 w-24 object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 sm:h-11 sm:w-28"
                      loading="lazy"
                    />
                  ))}
                  <span className="text-xs text-muted-foreground">et bien d'autres…</span>
                </div>
              </aside>
            </div>
          </div>

          {/* 4 Pillars Bar */}
          <div className="border-y border-border bg-secondary/50">
            <div className="mx-auto grid max-w-[1500px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-10 xl:px-12">
              {HERO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex min-h-[98px] items-center gap-3 border-border p-3 lg:border-r lg:px-6 lg:first:border-l"
                  >
                    <Icon className="h-7 w-7 shrink-0 text-primary" />
                    <div>
                      <h2 className="text-sm font-black">{pillar.title}</h2>
                      <p className="mt-1 text-xs leading-snug text-muted-foreground">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Omnichannel Overview */}
        <section id="fonctionnalites" className="overflow-hidden bg-popover py-16 sm:py-24">
          <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div className="grid items-center gap-10 min-[900px]:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.68fr)] min-[900px]:gap-5 xl:gap-8">
              <div>
                <p className="flex items-center gap-3 text-xs font-black uppercase text-brand-bright">
                  <span className="h-0.5 w-6 bg-brand-bright" />
                  Tous vos canaux, une seule plateforme
                </p>
                <h2 className="mt-7 text-3xl font-black leading-[1.08] text-home-navy sm:text-4xl xl:text-5xl">
                  Vos clients utilisent plusieurs canaux.
                  <br />
                  <span className="text-brand-bright">Vos équipes aussi.</span>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Appels, WhatsApp, SMS, emails… Centralisez toutes vos conversations dans Noormarket et
                  offrez une expérience client fluide, rapide et professionnelle.
                </p>
                <div className="mt-9 space-y-6">
                  {[
                    {
                      icon: Clock,
                      title: "Plus de simplicité",
                      text: "Toutes les conversations au même endroit.",
                    },
                    {
                      icon: Clock3,
                      title: "Plus de productivité",
                      text: "Des équipes mieux organisées.",
                    },
                    {
                      icon: Users,
                      title: "Des clients plus satisfaits",
                      text: "Des réponses plus rapides et un meilleur suivi.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="flex items-center gap-5">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-brand-bright">
                          <Icon className="h-7 w-7" />
                        </span>
                        <div>
                          <h3 className="text-base font-black text-home-navy sm:text-lg">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Button asChild className="mt-9 h-12 rounded-md px-6 text-base font-bold">
                  <Link to="/solutions">
                    Découvrir toutes les fonctionnalités <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="flex min-w-0 items-center justify-center min-[900px]:h-full">
                <img
                  src="/images/noormarket-multicanal-overview.png"
                  alt="Les appels, WhatsApp, SMS, emails, Instagram et le chat web centralisés dans Noormarket"
                  className="h-auto w-[96%] object-contain sm:w-[94%] min-[900px]:w-[98%] xl:w-full"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-6 rounded-2xl bg-primary/10 px-6 py-6 sm:flex-row sm:items-center sm:px-8 lg:justify-between">
              <div className="flex items-center gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-card text-brand-bright">
                  <Lightbulb className="h-7 w-7" />
                </span>
                <div>
                  <h3 className="text-lg font-black text-home-navy">
                    Moins d’outils. Plus de résultats.
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Avec Noormarket, vous connectez vos canaux, vos équipes et vos clients pour aller
                    plus loin.
                  </p>
                </div>
              </div>
              <p className="home-script border-l border-primary/30 pl-8 text-xl text-primary">
                Des conversations
                <br />
                qui avancent
              </p>
            </div>
          </div>
        </section>

        {/* Interactive 5-Tab Product Showcase */}
        <section
          className={`overflow-hidden bg-card pt-14 pb-10 sm:pt-16 sm:pb-12 ${currentTab.theme}`}
          aria-labelledby="product-showcase-title"
        >
          <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <header className="mx-auto max-w-4xl text-center">
              <p className="product-showcase-eyebrow flex items-center justify-center gap-4 text-xs font-black uppercase tracking-[0.2em]">
                <span className="h-px w-8" aria-hidden="true" />
                {currentTab.eyebrow}
                <span className="h-px w-8" aria-hidden="true" />
              </p>
              <h2
                id="product-showcase-title"
                className="mt-4 text-3xl font-black leading-[1.08] text-home-navy sm:text-4xl"
              >
                {currentTab.headlineLead}
                <br className="hidden sm:block" />{" "}
                <span className="product-showcase-accent">{currentTab.headlineAccent}</span>
              </h2>
              <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {currentTab.description}
              </p>
            </header>

            <div
              className="-mx-5 mt-9 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
              role="tablist"
              aria-label="Produits Noormarket"
            >
              <div className="grid min-w-[760px] grid-cols-5 gap-3">
                {SHOWCASE_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const active = idx === activeTabIdx;
                  return (
                    <Button
                      key={tab.id}
                      ref={(el: HTMLButtonElement | null) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`product-tab-${tab.id}`}
                      aria-controls="product-showcase-panel"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      variant="ghost"
                      className={`product-showcase-tab h-[68px] justify-start rounded-md px-4 ${
                        active ? "is-active" : ""
                      }`}
                      onClick={() => setActiveTabIdx(idx)}
                      onKeyDown={(ev) => handleTabKeyDown(ev, idx)}
                    >
                      <span className="product-showcase-tab-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 text-left">
                        <strong className="block text-sm">{tab.label}</strong>
                        <span className="block text-xs font-normal opacity-70">{tab.tabDetail}</span>
                      </span>
                    </Button>
                  );
                })}
              </div>
            </div>

            <div
              id="product-showcase-panel"
              role="tabpanel"
              aria-labelledby={`product-tab-${currentTab.id}`}
              className="mt-8 grid items-center gap-8 lg:grid-cols-[0.88fr_1.48fr_0.74fr]"
            >
              <div className="min-w-0">
                <h3 className="text-2xl font-black leading-[1.1] text-home-navy">
                  {currentTab.panelLead}{" "}
                  <span className="product-showcase-accent">{currentTab.panelAccent}</span>
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {currentTab.panelDescription}
                </p>
                <Button
                  asChild
                  className="product-showcase-cta mt-6 h-12 rounded-md px-6 text-sm font-bold"
                >
                  <Link to="/demo-gratuite">
                    Essayer gratuitement <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <p className="home-script product-showcase-accent mt-6 rotate-[-2deg] text-xl leading-tight">
                  {currentTab.highlight}
                </p>
              </div>

              <div className="min-w-0 lg:-mx-7">
                <img
                  src={currentTab.image}
                  alt={currentTab.imageAlt}
                  className="h-auto w-full object-contain"
                  loading="lazy"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {currentTab.benefits.slice(0, 5).map((benefit) => (
                  <div
                    key={benefit}
                    className="product-showcase-benefit flex min-h-[72px] items-center gap-3 rounded-md px-4 py-3 shadow-soft"
                  >
                    <span className="product-showcase-benefit-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                      <Check className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-bold leading-snug text-home-navy">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="product-showcase-reassurance mt-6 flex items-center gap-4 rounded-md px-6 py-5 lg:px-8">
              <div className="flex items-center gap-4">
                <span className="product-showcase-tab-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                  <currentTab.icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-sm font-black text-home-navy sm:text-base">
                    {currentTab.reassuranceTitle}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    {currentTab.reassuranceText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Industry Solutions Carousel */}
        <section id="solutions-metiers" className="bg-card pt-10 pb-20 sm:pt-12 sm:pb-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div className="mx-auto max-w-3xl text-center">
              <span className="home-badge">● Des solutions adaptées à votre secteur</span>
              <h2 className="mt-5 text-3xl font-black sm:text-4xl">
                Des solutions concrètes pour chaque métier
              </h2>
              <p className="mt-4 text-base text-muted-foreground">
                Que vous soyez une PME, une grande entreprise ou un centre de contact, Noormarket
                s'adapte à vos objectifs et à votre secteur d'activité.
              </p>
            </div>

            <div className="relative mt-10">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute -left-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-card shadow-medium md:flex"
                onClick={() => scrollCarousel(-1)}
                aria-label="Voir les solutions précédentes"
              >
                <ArrowLeft />
              </Button>
              <div
                ref={carouselRef}
                className="grid snap-x snap-mandatory grid-flow-col auto-cols-[82%] gap-4 overflow-x-auto pb-4 sm:auto-cols-[47%] lg:auto-cols-[calc((100%-4rem)/5)] lg:overflow-hidden"
              >
                {INDUSTRY_CARDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="snap-start overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
                    >
                      <div className="relative h-40">
                        <img
                          src={item.image}
                          alt={`Professionnel africain — ${item.title}`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute -bottom-5 left-4 flex h-11 w-11 items-center justify-center rounded-xl border-4 border-card bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" />
                        </span>
                      </div>
                      <div className="p-5 pt-8">
                        <h3 className="text-base font-black">{item.title}</h3>
                        <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
                        <Link
                          to={item.href}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                        >
                          Voir la solution <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-card shadow-medium md:flex"
                onClick={() => scrollCarousel(1)}
                aria-label="Voir les solutions suivantes"
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
        </section>

        {/* Client Cases & Testimonials */}
        <section className="bg-card pb-20 sm:pb-28">
          <div className="mx-auto grid max-w-[1440px] gap-5 px-5 sm:px-8 lg:grid-cols-[1.9fr_1fr] lg:px-10 xl:px-12">
            <article className="home-result-bg overflow-hidden rounded-2xl p-5 sm:p-7">
              <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <span className="home-badge">● Cas client</span>
                  <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
                    {currentCase.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {currentCase.text}
                  </p>
                  <blockquote className="mt-5 rounded-xl bg-card/80 p-4 text-sm font-semibold leading-relaxed">
                    <Quote className="mb-2 h-6 w-6 text-primary/40" />“{currentCase.quote}”
                  </blockquote>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-sm font-black">Équipe {currentCase.company}</span>
                    <img
                      src={currentCase.logo}
                      alt={currentCase.company}
                      className="h-8 w-24 object-contain"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="relative min-h-[360px] overflow-hidden rounded-xl">
                  <img
                    src={currentCase.image}
                    alt={`Collaborateur ${currentCase.company}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-y-5 left-3 flex flex-col justify-center gap-3">
                    {currentCase.metrics.map((metric) => {
                      const MetricIcon = metric.icon;
                      return (
                        <div
                          key={metric.label}
                          className="w-[150px] rounded-xl bg-card p-3 shadow-large"
                        >
                          <MetricIcon className="h-5 w-5 text-primary" />
                          <p className="mt-1 text-lg font-black">{metric.label}</p>
                          <p className="text-[10px] text-muted-foreground">{metric.sub}</p>
                        </div>
                      );
                    })}
                  </div>
                  <Button asChild variant="outline" className="absolute right-4 bottom-4 rounded-full bg-card">
                    <Link to="/ressources/cas-clients">
                      Lire le cas complet <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  className="rounded-full bg-card"
                  onClick={toggleCase}
                  aria-label="Cas client précédent"
                >
                  <ArrowLeft />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="rounded-full bg-card"
                  onClick={toggleCase}
                  aria-label="Cas client suivant"
                >
                  <ArrowRight />
                </Button>
              </div>
            </article>

            <aside className="home-result-bg flex flex-col rounded-2xl p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="home-badge">● Ils parlent de nous</span>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8 rounded-full bg-card"
                    onClick={toggleCase}
                    aria-label="Témoignage précédent"
                  >
                    <ArrowLeft />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8 rounded-full bg-card"
                    onClick={toggleCase}
                    aria-label="Témoignage suivant"
                  >
                    <ArrowRight />
                  </Button>
                </div>
              </div>
              <h2 className="mt-5 text-2xl font-black leading-tight sm:text-3xl">
                La confiance de nos clients est notre plus grande fierté
              </h2>
              <div className="mt-6 flex flex-1 flex-col rounded-xl border border-border bg-card p-5 shadow-soft">
                <Quote className="h-9 w-9 text-primary/25" />
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  “{currentCase.quote}”
                </p>
                <div className="mt-auto flex items-center justify-between gap-4 pt-8">
                  <div>
                    <p className="text-sm font-black">Équipe {currentCase.company}</p>
                    <p className="text-xs text-muted-foreground">Relation client</p>
                  </div>
                  <img
                    src={currentCase.logo}
                    alt={currentCase.company}
                    className="h-8 w-24 object-contain"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {CASE_STUDIES.map((cs, idx) => (
                  <Button
                    key={cs.company}
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setCaseIdx(idx)}
                    aria-label={`Afficher ${cs.company}`}
                    className="h-5 w-8 rounded-full p-0"
                  >
                    <span
                      className={`h-2 rounded-full ${
                        idx === caseIdx ? "w-6 bg-primary" : "w-2 bg-muted"
                      }`}
                    />
                  </Button>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-card pb-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div className="home-final-cta rounded-2xl px-6 py-8 text-primary-foreground sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
              <div>
                <p className="text-xs font-bold uppercase text-primary-foreground/65">
                  Prêt à passer au niveau supérieur ?
                </p>
                <h2 className="mt-2 text-3xl font-black sm:text-4xl">
                  Essayez Noormarket gratuitement
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-primary-foreground/70 sm:text-base">
                  Créez votre compte en quelques minutes et découvrez la puissance de la
                  communication intelligente.
                </p>
              </div>
              <div className="mt-6 flex shrink-0 flex-col gap-3 sm:flex-row lg:mt-0">
                <Button
                  asChild
                  className="h-12 rounded-lg bg-primary-light px-6 font-bold hover:bg-primary-light/90"
                >
                  <Link to="/demo-gratuite">
                    Créer mon compte gratuitement <ArrowRight />
                  </Link>
                </Button>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 lg:absolute lg:mt-24">
                {["Activation en quelques minutes", "Support local en Afrique"].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-2 text-xs text-primary-foreground/75"
                  >
                    <Check className="h-4 w-4 text-primary-light" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
