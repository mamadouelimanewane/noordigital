import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Quote,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Footer, Header } from "@/components/SiteChrome";

const SOLUTIONS = [
  {
    icon: Phone,
    title: "Téléphonie cloud",
    image: "/images/visuel-appels.png",
    imageAlt: "Tableau de bord des appels Noormarket",
    description: "Des numéros locaux et internationaux avec une qualité d'appel exceptionnelle.",
    points: [
      "Numéros locaux en Côte d'Ivoire",
      "Appels entrants et sortants",
      "Messagerie vocale et rappel",
      "Supervision des appels",
    ],
    href: "/produits/telephonie-cloud",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Business API",
    image: "/images/visuel-whatsapp.png",
    imageAlt: "Conversations WhatsApp dans Noormarket",
    description: "Communiquez avec vos clients à grande échelle sur leur canal préféré.",
    points: [
      "Messages en masse et ciblés",
      "Réponses automatiques",
      "Chatbot IA et agents humains",
      "Suivi des conversations",
    ],
    href: "/produits/whatsapp",
  },
  {
    icon: MessageSquare,
    title: "SMS professionnel",
    image: "/images/visuel-sms.png",
    imageAlt: "Campagne SMS dans Noormarket",
    description: "Lancez des campagnes SMS, OTP et notifications transactionnelles.",
    points: [
      "Campagnes marketing",
      "SMS OTP sécurisé",
      "Messages personnalisés",
      "Intégration simple via API",
    ],
    href: "/produits/sms",
  },
  {
    icon: Mail,
    title: "Emails",
    image: "/images/visuel-emails.png",
    imageAlt: "Campagne d'emails dans Noormarket",
    description: "Envoyez des emails professionnels depuis la plateforme.",
    points: [
      "Campagnes d'emailing",
      "Modèles personnalisés",
      "Suivi des ouvertures et clics",
      "Intégration CRM",
    ],
    href: "/produits/automatisation",
  },
  {
    icon: Bot,
    title: "Agents IA",
    image: "/images/visuel-agents-ia.png",
    imageAlt: "Agent vocal IA Noormarket en conversation",
    description: "Des agents vocaux et chat IA qui répondent, qualifiez et convertissent.",
    points: [
      "Disponibles 24h/24 et 7j/7",
      "Qualification automatique des leads",
      "Prise de rendez-vous",
      "Transfert vers un humain",
    ],
    href: "/produits/agent-ia-vocal",
  },
  {
    icon: Users,
    title: "CRM & Centre d'appels",
    image: "/images/visuel-crm.png",
    imageAlt: "Contacts CRM dans Noormarket",
    description: "Centralisez vos contacts, suivez vos opportunités et pilotez vos équipes.",
    points: [
      "Gestion des contacts et opportunités",
      "Suivi des appels, chats et emails",
      "Tableaux de bord et rapports",
      "Collaboration en équipe",
    ],
    href: "/produits/crm",
  },
];

const SECTORS = [
  {
    image: "/images/home-retail.jpg",
    icon: Phone,
    title: "Commerce & E-commerce",
    text: "Attirez plus de clients et augmentez vos ventes.",
  },
  {
    image: "/images/home-finance.jpg",
    icon: Users,
    title: "Banques, Fintech & Assurance",
    text: "Améliorez la relation client et automatisez vos opérations.",
  },
  {
    image: "/images/home-support.jpg",
    icon: MessageCircle,
    title: "Santé & Éducation",
    text: "Informez, prenez des rendez-vous et suivez vos patients / apprenants.",
  },
  {
    image: "/images/home-contact-center.jpg",
    icon: Bot,
    title: "Services & Industrie",
    text: "Restez connecté avec vos clients et partenaires.",
  },
];

const INTEGRATIONS = [
  "HubSpot",
  "Salesforce",
  "Zoho",
  "Shopify",
  "WooCommerce",
  "Wave",
  "Orange Money",
  "Claude MCP",
  "Zapier",
];

export function SolutionsPage() {
  useEffect(() => {
    document.title = "Solutions - Une plateforme complète pour votre communication client | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-card">
      <Header />

      <section className="overflow-hidden pt-32 pb-16 sm:pt-36 sm:pb-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="home-badge">— Nos solutions</span>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
              Une plateforme complète pour toute votre{" "}
              <span className="text-primary">communication client</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Appels, WhatsApp, SMS, agents IA, CRM et plus encore. Tout ce dont vous avez besoin
              pour attirer, servir et fidéliser vos clients, réuni dans une seule plateforme.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="font-bold">
                <Link to="/demo-gratuite">
                  Essayer gratuitement <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="font-bold">
                <Link to="/contact">Voir une démo</Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" /> Activation rapide
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="h-4 w-4 text-primary" /> Support local en Afrique
              </span>
            </div>
          </div>

          <div className="relative">
            <img
              src="/images/noormarket-multicanal-overview.png"
              alt="Aperçu de la plateforme Noormarket sur ordinateur et mobile"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      </section>

      <section className="bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="home-badge">— Nos solutions en détail</span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Des outils puissants, pensés pour les entreprises africaines
              </h2>
            </div>
            <p className="max-w-sm text-muted-foreground">
              Une solution simple, fiable et locale pour une relation client plus performante.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <article
                  key={sol.title}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
                >
                  <div className="relative h-40 bg-secondary/40">
                    <img
                      src={sol.image}
                      alt={sol.imageAlt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold">{sol.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {sol.description}
                    </p>
                    <ul className="mt-4 space-y-2.5">
                      {sol.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={sol.href}
                      className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-primary hover:underline"
                    >
                      En savoir plus <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="home-badge">— Pour chaque métier, une solution</span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Des solutions adaptées à votre activité
              </h2>
            </div>
            <p className="max-w-sm text-muted-foreground">
              Que vous soyez une PME, une startup ou une grande entreprise, Noormarket s'adapte à vos
              besoins.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SECTORS.map((sec) => {
              const Icon = sec.icon;
              return (
                <article
                  key={sec.title}
                  className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
                >
                  <div className="relative h-40">
                    <img
                      src={sec.image}
                      alt={`Professionnel africain — ${sec.title}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute -bottom-5 left-4 flex h-11 w-11 items-center justify-center rounded-xl border-4 border-card bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="p-5 pt-8">
                    <h3 className="text-lg font-black">{sec.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {sec.text}
                    </p>
                    <Link
                      to="/contact"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                    >
                      Voir la solution <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="relative overflow-hidden rounded-2xl">
            <img
              src="/images/home-contact-center.jpg"
              alt="Entreprise ivoirienne utilisant Noormarket"
              className="h-64 w-full object-cover sm:h-72"
              loading="lazy"
            />
            <span className="absolute bottom-4 left-4 rounded-full bg-card/95 px-4 py-2 text-sm font-bold text-primary shadow-soft">
              Des entreprises ivoiriennes nous font déjà confiance !
            </span>
          </div>
          <figure>
            <Quote className="mb-4 h-8 w-8 text-primary" />
            <blockquote className="text-xl font-semibold leading-relaxed sm:text-2xl">
              Noormarket nous a permis de mieux gérer nos appels et d'offrir une expérience client plus
              rapide. Nos équipes sont plus efficaces et nos clients plus satisfaits.
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <img
                src="/images/home-support.jpg"
                alt="Aminata Koné"
                className="h-11 w-11 rounded-full object-cover"
                loading="lazy"
              />
              <div>
                <div className="font-bold">Aminata Koné</div>
                <div className="text-sm text-muted-foreground">Directrice, PME à Abidjan</div>
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="home-badge">— Les outils, notre plateforme</span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Des intégrations qui simplifient votre quotidien
              </h2>
            </div>
            <p className="max-w-sm text-muted-foreground">
              Connectez Noormarket à vos outils préférés pour un workflow encore plus puissant.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {INTEGRATIONS.map((tool) => (
              <span
                key={tool}
                className="rounded-xl border border-border bg-card px-5 py-3 text-sm font-bold text-foreground shadow-soft"
              >
                {tool}
              </span>
            ))}
            <Link
              to="/integrations"
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-primary/40 px-5 py-3 text-sm font-bold text-primary hover:bg-primary/5"
            >
              Voir les +250 intégrations <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="pt-4 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 sm:py-16">
            <span className="text-sm font-bold uppercase tracking-widest opacity-80">
              — Prêt à transformer votre communication ?
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
              Découvrez tout le potentiel de Noormarket
            </h2>
            <p className="mx-auto mt-4 max-w-xl opacity-90">
              Une plateforme simple, puissante et adaptée aux entreprises africaines.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary" className="font-bold">
                <Link to="/demo-gratuite">
                  Démarrer gratuitement <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/40 bg-transparent font-bold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/contact">Parler à un conseiller</Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold opacity-90">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> Mise en place rapide
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="h-4 w-4" /> Support local
              </span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
