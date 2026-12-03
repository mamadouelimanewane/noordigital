import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Link2,
  List,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquareText,
  Phone,
  Shield,
  Signal,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface MegaFeature {
  title: string;
  text: string;
}

interface MegaPromoCard {
  icon: typeof Signal;
  lines: [string, string];
}

interface MegaProduct {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  icon: typeof Phone;
  color: string;
  featuresTitle: string;
  features: MegaFeature[];
  promo: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    cards: MegaPromoCard[];
  };
}

export const MEGA_PRODUCTS: MegaProduct[] = [
  {
    id: "appels",
    label: "Appels",
    subtitle: "Numéros locaux, SIP Trunk, SDA",
    href: "/produits/telephonie-cloud",
    icon: Phone,
    color: "call",
    featuresTitle: "Fonctionnalités principales",
    features: [
      { title: "Numéros locaux", text: "Côte d'Ivoire, Sénégal bientôt" },
      { title: "SIP Trunk", text: "Intégrez votre infrastructure existante" },
      { title: "SDA (Standard automatique)", text: "Orientez vos appels intelligemment" },
      { title: "Enregistrement des appels", text: "Pour un meilleur suivi" },
      { title: "Statistiques en temps réel", text: "Suivez la performance de vos équipes" },
      { title: "Intégrations CRM", text: "Connectez Noormarket à vos outils" },
    ],
    promo: {
      title: "Des appels professionnels sans frontières",
      description:
        "Communiquez facilement avec vos clients grâce à des numéros locaux, un standard intelligent et des fonctionnalités avancées.",
      image: "/images/visuel-appels.png",
      imageAlt: "Interface Noormarket pour les appels professionnels sur ordinateur et mobile",
      cards: [
        { icon: Signal, lines: ["Qualité HD", ""] },
        { icon: Globe, lines: ["Disponible", "en Côte d'Ivoire"] },
        { icon: Link2, lines: ["Compatible", "avec vos outils"] },
      ],
    },
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    subtitle: "Business API officielle",
    href: "/produits/whatsapp",
    icon: MessageCircle,
    color: "whatsapp",
    featuresTitle: "Fonctionnalités WhatsApp",
    features: [
      { title: "Business API officielle", text: "Une solution sécurisée et conforme" },
      { title: "Envoi en masse", text: "Campagnes ciblées et personnalisées" },
      { title: "Réponses automatiques", text: "Chatbot et scénarios intelligents" },
      { title: "Intégration CRM", text: "Centralisez toutes vos conversations" },
      { title: "Messages interactifs", text: "Boutons, listes, formulaires" },
      { title: "Suivi et statistiques", text: "Mesurez la performance en temps réel" },
    ],
    promo: {
      title: "Vos conversations au service de votre croissance.",
      description:
        "Engagez vos clients sur WhatsApp avec une solution professionnelle, sécurisée et simple à intégrer.",
      image: "/images/visuel-whatsapp.png",
      imageAlt: "Campagne et conversations WhatsApp gérées avec Noormarket",
      cards: [
        { icon: Shield, lines: ["Sécurisé", "et conforme"] },
        { icon: Globe, lines: ["Disponible", "dans plusieurs pays"] },
        { icon: Link2, lines: ["Facile à intégrer", "à vos outils"] },
      ],
    },
  },
  {
    id: "sms",
    label: "SMS",
    subtitle: "Envoi en masse et OTP",
    href: "/produits/sms",
    icon: MessageSquareText,
    color: "sms",
    featuresTitle: "Fonctionnalités SMS",
    features: [
      { title: "Envoi en masse", text: "Campagnes SMS simples et rapides" },
      { title: "SMS transactionnels", text: "OTP, alertes, notifications" },
      { title: "Personnalisation", text: "Messages dynamiques (nom, code, etc.)" },
      { title: "Planification", text: "Programmez vos envois" },
      { title: "Rapports en temps réel", text: "Suivez la délivrabilité et les performances" },
      { title: "Couverture en Afrique", text: "Envoi vers tous les opérateurs" },
      { title: "Intégration facile", text: "API, webhooks et plugins" },
    ],
    promo: {
      title: "Des messages qui génèrent des résultats.",
      description:
        "Informez, alertez, engagez vos clients avec des campagnes SMS rapides, fiables et accessibles partout en Afrique.",
      image: "/images/visuel-sms.png",
      imageAlt: "Campagne SMS, messages et statistiques dans Noormarket",
      cards: [
        { icon: Shield, lines: ["Fiable", "et sécurisé"] },
        { icon: Globe, lines: ["Disponible", "dans toute l'Afrique"] },
        { icon: Zap, lines: ["Intégration", "rapide (API)"] },
      ],
    },
  },
  {
    id: "emails",
    label: "Emails",
    subtitle: "Campagnes et automatisations",
    href: "/produits/campagnes-multicanales",
    icon: Mail,
    color: "email",
    featuresTitle: "Fonctionnalités Emails",
    features: [
      { title: "Campagnes email", text: "Envoyez des emails professionnels en quelques clics" },
      { title: "Modèles personnalisés", text: "Utilisez ou créez vos propres templates" },
      { title: "Automatisations", text: "Scénarios selon le comportement de vos contacts" },
      { title: "Segmentation avancée", text: "Ciblez le bon public pour de meilleurs résultats" },
      { title: "Statistiques en temps réel", text: "Suivez ouvertures, clics et conversions" },
      { title: "Intégration CRM", text: "Centralisez vos emails et vos contacts" },
      { title: "Délivrabilité optimisée", text: "Une infrastructure fiable et conforme" },
    ],
    promo: {
      title: "Des campagnes qui créent des opportunités.",
      description:
        "Communiquez efficacement avec vos clients et prospects grâce à une solution email professionnelle, fiable et simple à utiliser.",
      image: "/images/visuel-emails.png",
      imageAlt: "Tableau de bord des campagnes email Noormarket",
      cards: [
        { icon: Shield, lines: ["Sécurisé", "et conforme"] },
        { icon: Globe, lines: ["Disponible", "dans toute l'Afrique"] },
        { icon: Link2, lines: ["Intégration facile", "avec vos outils"] },
      ],
    },
  },
  {
    id: "crm",
    label: "CRM",
    subtitle: "Contacts, pipeline, automatisations",
    href: "/produits/crm",
    icon: List,
    color: "crm",
    featuresTitle: "Fonctionnalités CRM",
    features: [
      { title: "Gestion des contacts", text: "Centralisez tous vos contacts au même endroit." },
      {
        title: "Pipeline de ventes",
        text: "Suivez vos opportunités de la prospection à la conversion.",
      },
      {
        title: "Historique des interactions",
        text: "Appels, WhatsApp, SMS, emails dans une seule vue.",
      },
      { title: "Tâches et rappels", text: "Ne manquez plus aucune opportunité." },
      {
        title: "Automatisations",
        text: "Attribuez, segmentez et déclenchez des actions automatiquement.",
      },
      { title: "Rapports et statistiques", text: "Mesurez la performance de vos équipes." },
      {
        title: "Intégrations",
        text: "Connectez votre CRM à vos outils (WhatsApp, SMS, Emails, etc.).",
      },
    ],
    promo: {
      title: "Centralisez vos relations. Accélérez votre croissance.",
      description:
        "Un CRM simple et puissant pour gérer vos contacts, suivre vos opportunités et automatiser vos communications depuis une seule plateforme.",
      image: "/images/visuel-crm.png",
      imageAlt: "Gestion des contacts dans le CRM Noormarket",
      cards: [
        { icon: Users, lines: ["Contacts", "centralisés"] },
        { icon: Zap, lines: ["Pipeline", "commercial"] },
        { icon: Clock, lines: ["Gain de temps", "avec les automatisations"] },
      ],
    },
  },
  {
    id: "agents-ia",
    label: "Agents IA",
    subtitle: "Appels et messages intelligents",
    href: "/produits/agent-ia-vocal",
    icon: Bot,
    color: "agent",
    featuresTitle: "Fonctionnalités Agents IA",
    features: [
      {
        title: "Réponses instantanées 24/7",
        text: "Répondez à vos clients à tout moment, sur tous les canaux.",
      },
      {
        title: "Appels et conversations naturelles",
        text: "Un agent vocal IA qui parle comme un humain.",
      },
      {
        title: "Qualification des prospects",
        text: "Identifiez les bons leads et collectez les informations clés.",
      },
      {
        title: "Automatisation des tâches",
        text: "Prise de rendez-vous, suivi, relances, FAQ, support client, etc.",
      },
      { title: "Multicanal", text: "Disponible sur appels, WhatsApp, SMS et site web." },
      {
        title: "Intégration CRM",
        text: "Synchronisez automatiquement les conversations et les données.",
      },
    ],
    promo: {
      title: "Un assistant toujours disponible pour vos clients.",
      description:
        "Automatisez vos conversations, qualifiez vos prospects et offrez une expérience client exceptionnelle grâce à l'IA.",
      image: "/images/visuel-agents-ia.png",
      imageAlt: "Agent IA Noormarket pour les appels et messages multicanaux",
      cards: [
        { icon: Zap, lines: ["Réponses", "instantanées"] },
        { icon: Clock, lines: ["Disponible", "à toute heure"] },
        { icon: ArrowRight, lines: ["Transfert", "vers un humain"] },
      ],
    },
  },
];

const NAV_LINKS = [
  { label: "Solutions", href: "/solutions" },
  { label: "Intégrations", href: "/integrations" },
  { label: "Tarifs", href: "/tarifs" },
  { label: "Ressources", href: "/ressources" },
  { label: "Partenaires", href: "/partenaires" },
];

export function Header({ dark = false }: { dark?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileActiveProduct, setMobileActiveProduct] = useState<string | null>(null);
  const [hoveredProductId, setHoveredProductId] = useState<string>(MEGA_PRODUCTS[0].id);
  const closeTimer = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setActiveMenu(null), 180);
  };

  const closeAll = () => {
    clearCloseTimer();
    setActiveMenu(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setActiveMenu(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      clearCloseTimer();
    };
  }, []);

  const currentProduct =
    MEGA_PRODUCTS.find((p) => p.id === hoveredProductId) ?? MEGA_PRODUCTS[0];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b ${
        dark ? "border-primary-foreground/10 bg-primary" : "border-border/60 bg-popover"
      }`}
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto flex h-20 max-w-[1500px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-10 xl:px-12">
        <Link to="/" className="flex min-w-0 items-center gap-4" aria-label="Noormarket, accueil">
          <img
            src="/images/noormarket-logo.svg"
            alt="Noormarket"
            className={`h-8 w-auto shrink-0 ${dark ? "brightness-0 invert" : ""}`}
          />
          <span
            className={`hidden border-l pl-4 text-xs font-medium leading-snug xl:block ${
              dark
                ? "border-primary-foreground/20 text-primary-foreground/65"
                : "border-border text-muted-foreground"
            }`}
          >
            La communication intelligente
            <br />
            pour l'Afrique.
          </span>
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Navigation principale">
          <button
            type="button"
            className={`flex h-10 cursor-pointer items-center gap-1 rounded-lg bg-transparent px-3 text-sm font-semibold transition-colors ${
              dark
                ? activeMenu === "produits"
                  ? "text-brand-bright"
                  : "text-primary-foreground/80 hover:text-primary-foreground"
                : activeMenu === "produits"
                ? "text-primary"
                : "text-foreground/80 hover:text-primary"
            }`}
            aria-haspopup="true"
            aria-expanded={activeMenu === "produits"}
            onMouseEnter={() => {
              clearCloseTimer();
              setActiveMenu("produits");
            }}
            onClick={() => setActiveMenu((prev) => (prev === "produits" ? null : "produits"))}
          >
            Produits
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              onMouseEnter={scheduleClose}
              className={`flex h-10 items-center gap-1 rounded-lg bg-transparent px-3 text-sm font-semibold ${
                dark
                  ? "text-primary-foreground/80 hover:text-primary-foreground"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Button
            asChild
            variant="outline"
            className={`h-11 rounded-lg px-5 font-bold ${
              dark
                ? "border-primary-foreground/45 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                : "bg-popover hover:bg-popover hover:text-primary"
            }`}
          >
            <Link to="/connexion">Se connecter</Link>
          </Button>
          <Button
            asChild
            className="h-11 rounded-lg bg-[hsl(var(--brand-bright))] px-6 font-bold hover:bg-[hsl(var(--brand-bright)/0.9)]"
          >
            <Link to="/demo-gratuite">
              Essayer gratuitement <ArrowRight />
            </Link>
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={
            dark
              ? "text-primary-foreground hover:bg-primary-light hover:text-primary-foreground lg:hidden"
              : "lg:hidden"
          }
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {mobileOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {activeMenu === "produits" && (
        <div
          className="absolute inset-x-0 top-full hidden px-5 pb-8 sm:px-8 lg:block lg:px-10 xl:px-12"
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
        >
          <div className="relative mx-auto max-w-[1400px]">
            <span
              className="absolute -top-1.5 left-[26%] h-3 w-3 rotate-45 border-l border-t border-border bg-popover"
              aria-hidden="true"
            />
            <div className="mega-panel grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
              <div>
                <p className="mb-4 px-3 text-base font-black text-foreground">Nos produits</p>
                <ul className="space-y-1">
                  {MEGA_PRODUCTS.map((prod) => {
                    const Icon = prod.icon;
                    return (
                      <li key={prod.id} className={`mega-c-${prod.color}`}>
                        <Link
                          to={prod.href}
                          className="mega-row"
                          data-active={prod.id === hoveredProductId}
                          onMouseEnter={() => setHoveredProductId(prod.id)}
                          onFocus={() => setHoveredProductId(prod.id)}
                          onClick={closeAll}
                        >
                          <span className="mega-icon">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="mega-row-title block text-sm font-bold text-foreground">
                              {prod.label}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {prod.subtitle}
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div
                className={`mega-c-${currentProduct.color} flex flex-col border-border lg:border-l lg:pl-6`}
              >
                <p className="mb-4 text-base font-black text-foreground">
                  {currentProduct.featuresTitle}
                </p>
                <ul className="space-y-3.5">
                  {currentProduct.features.map((feat) => (
                    <li key={feat.title} className="flex gap-3">
                      <span className="mega-check mt-0.5">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-foreground">
                          {feat.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">{feat.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <Link to={currentProduct.href} className="mega-cta mt-5" onClick={closeAll}>
                  Découvrir toutes les fonctionnalités <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className={`mega-c-${currentProduct.color}`}>
                <div className="mega-promo h-full">
                  <span className="mega-pill">
                    <span className="mega-icon h-8 w-8 rounded-full">
                      <currentProduct.icon className="h-4 w-4" />
                    </span>
                    {currentProduct.label}
                  </span>
                  <h3 className="mt-4 text-2xl font-black leading-tight text-[hsl(var(--home-navy))]">
                    {currentProduct.promo.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {currentProduct.promo.description}
                  </p>
                  <img
                    src={currentProduct.promo.image}
                    alt={currentProduct.promo.imageAlt}
                    className="mx-auto mt-4 h-auto w-full max-w-[430px] object-contain"
                    loading="lazy"
                  />
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    {currentProduct.promo.cards.map((card) => {
                      const CardIcon = card.icon;
                      return (
                        <div
                          key={card.lines.join(" ")}
                          className="flex items-center gap-2 rounded-xl bg-popover p-3 shadow-soft"
                        >
                          <span className="mega-icon-soft h-8 w-8">
                            <CardIcon className="h-4 w-4" />
                          </span>
                          <span className="text-xs font-semibold leading-tight text-foreground">
                            {card.lines[0]}
                            {card.lines[1] && (
                              <>
                                <br />
                                <span className="font-medium text-muted-foreground">
                                  {card.lines[1]}
                                </span>
                              </>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <nav
          className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-border bg-popover px-5 py-5 lg:hidden"
          aria-label="Navigation mobile"
        >
          <div className="grid gap-1">
            <button
              type="button"
              className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-3 text-sm font-bold hover:bg-accent"
              aria-expanded={mobileProductsOpen}
              onClick={() => setMobileProductsOpen((prev) => !prev)}
            >
              Produits
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileProductsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {mobileProductsOpen && (
              <div className="grid gap-1 pl-2">
                {MEGA_PRODUCTS.map((prod) => {
                  const Icon = prod.icon;
                  const expanded = mobileActiveProduct === prod.id;
                  return (
                    <div key={prod.id} className={`mega-c-${prod.color}`}>
                      <button
                        type="button"
                        className="mega-row"
                        aria-expanded={expanded}
                        onClick={() => setMobileActiveProduct((p) => (p === prod.id ? null : prod.id))}
                      >
                        <span className="mega-icon">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="mega-row-title block text-sm font-bold text-foreground">
                            {prod.label}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {prod.subtitle}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-muted-foreground transition-transform ${
                            expanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {expanded && (
                        <div className="px-3 pb-3 pt-1">
                          <ul className="space-y-2.5">
                            {prod.features.map((feat) => (
                              <li key={feat.title} className="flex gap-2.5">
                                <span className="mega-check mt-0.5">
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-sm font-bold text-foreground">
                                    {feat.title}
                                  </span>
                                  <span className="block text-xs text-muted-foreground">
                                    {feat.text}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                          <Link to={prod.href} className="mega-cta mt-3" onClick={closeAll}>
                            Découvrir toutes les fonctionnalités <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={closeAll}
                className="rounded-lg px-3 py-3 text-sm font-bold hover:bg-accent"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
            <Button asChild variant="outline" className="rounded-lg bg-popover">
              <Link to="/connexion" onClick={closeAll}>
                Se connecter
              </Link>
            </Button>
            <Button
              asChild
              className="rounded-lg bg-[hsl(var(--brand-bright))] hover:bg-[hsl(var(--brand-bright)/0.9)]"
            >
              <Link to="/demo-gratuite" onClick={closeAll}>
                Essayer gratuitement
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

const FOOTER_COLUMNS = [
  {
    title: "Produit",
    links: [
      { name: "Agent IA Vocal", href: "/produits/agent-ia-vocal" },
      { name: "Téléphonie Multicanaux", href: "/produits/telephonie-multicanaux" },
      { name: "CRM", href: "/produits/crm" },
      { name: "WhatsApp Business", href: "/produits/whatsapp" },
      { name: "Analytics", href: "/produits/analytics" },
      { name: "Numéros Virtuels", href: "/produits/numeros-virtuels" },
    ],
  },
  {
    title: "Solutions",
    links: [{ name: "Toutes les solutions", href: "/solutions" }],
  },
  {
    title: "Ressources",
    links: [
      { name: "Blog", href: "/ressources/blog" },
      { name: "Documentation", href: "/ressources/documentation" },
      { name: "Cas clients", href: "/ressources/cas-clients" },
      { name: "Tarifs", href: "/tarifs" },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { name: "Démo gratuite", href: "/demo-gratuite" },
      { name: "Contact", href: "/contact" },
      { name: "À propos", href: "/a-propos" },
      { name: "Support", href: "/produits/support" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <img src="/images/noormarket-logo-white.svg" alt="Noormarket" className="mb-4 h-8" />
            <p className="mb-6 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
              La solution de téléphonie cloud #1 pour les PME africaines. Abordable, fiable,
              locale.
            </p>
            <div className="space-y-2 text-sm text-primary-foreground/70">
              <a
                href="tel:+2250778318386"
                className="flex items-center gap-2 transition-colors hover:text-primary-foreground"
              >
                <Phone className="h-3.5 w-3.5" /> +225 07 78 31 83 86
              </a>
              <a
                href="mailto:contact@tooani.com"
                className="flex items-center gap-2 transition-colors hover:text-primary-foreground"
              >
                <Mail className="h-3.5 w-3.5" /> contact@tooani.com
              </a>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5" /> Abidjan, Côte d'Ivoire
              </div>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 text-sm font-semibold">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-sm text-primary-foreground/60 transition-colors hover:text-primary-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-primary-foreground/15 pt-6 sm:flex-row">
          <p className="text-xs text-primary-foreground/50">© 2025 Noormarket. Tous droits réservés.</p>
          <div className="flex gap-6 text-xs text-primary-foreground/50">
            <Link to="/cgu" className="transition-colors hover:text-primary-foreground">
              Conditions (CGU)
            </Link>
            <Link to="/confidentialite" className="transition-colors hover:text-primary-foreground">
              Confidentialité
            </Link>
            <Link
              to="/ressources/documentation"
              className="transition-colors hover:text-primary-foreground"
            >
              Mentions légales
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("tooani-open-consent"))}
              className="cursor-pointer transition-colors hover:text-primary-foreground"
            >
              Préférences cookies
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
