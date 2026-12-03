import { inquiryEmail, submitInquiry } from "@/lib/inquiries";
import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  Headphones,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel, Pill } from "@/components/ui/Surface";
import { FieldLabel, TextAreaField, TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { Footer, Header, MEGA_PRODUCTS } from "@/components/SiteChrome";

const EXTRA_PRODUCT_DETAILS: Record<
  string,
  {
    badge: string;
    title: string;
    subtitle: string;
    image: string;
    features: { title: string; text: string }[];
  }
> = {
  "telephonie-cloud": {
    badge: "Téléphonie Cloud",
    title: "Des appels professionnels sans frontières",
    subtitle:
      "Téléphonie cloud au Sénégal, standard SVI intelligent, enregistrement HD et supervision en temps réel.",
    image: "/images/visuel-appels.png",
    features: MEGA_PRODUCTS[0].features,
  },
  "telephonie-multicanaux": {
    badge: "Téléphonie Multicanaux",
    title: "Tous vos canaux réunis dans un seul espace",
    subtitle:
      "Centralisez appels, WhatsApp, SMS, emails et réseaux sociaux pour ne perdre aucune opportunité.",
    image: "/images/noormarket-multicanal-overview.png",
    features: MEGA_PRODUCTS[0].features,
  },
  "standard-telephonique-cloud": {
    badge: "Standard Cloud",
    title: "Orientez chaque appel vers le bon interlocuteur",
    subtitle:
      "Configurez vos menus SVI multi-niveaux, files d'attente et horaires d'ouverture en quelques clics.",
    image: "/images/visuel-appels.png",
    features: MEGA_PRODUCTS[0].features,
  },
  whatsapp: {
    badge: "WhatsApp Business API",
    title: "Vos conversations au service de votre croissance",
    subtitle:
      "Engagez vos clients sur WhatsApp avec une solution officielle, sécurisée et multi-agents.",
    image: "/images/visuel-whatsapp.png",
    features: MEGA_PRODUCTS[1].features,
  },
  sms: {
    badge: "SMS Professionnel",
    title: "Des messages qui génèrent des résultats",
    subtitle:
      "Campagnes marketing ciblées, codes OTP sécurisés et alertes transactionnelles partout en Afrique.",
    image: "/images/visuel-sms.png",
    features: MEGA_PRODUCTS[2].features,
  },
  "campagnes-multicanales": {
    badge: "Campagnes & Emails",
    title: "Des campagnes qui créent des opportunités",
    subtitle:
      "Automatisez vos emails, SMS et séquences WhatsApp depuis une seule plateforme connectée au CRM.",
    image: "/images/visuel-emails.png",
    features: MEGA_PRODUCTS[3].features,
  },
  automatisation: {
    badge: "Automatisation",
    title: "Gagnez du temps sur vos tâches répétitives",
    subtitle:
      "Déclenchez des relances automatiques, assignez vos leads et suivez vos conversions sans effort.",
    image: "/images/visuel-emails.png",
    features: MEGA_PRODUCTS[3].features,
  },
  crm: {
    badge: "CRM Noormarket",
    title: "Centralisez vos relations. Accélérez votre croissance.",
    subtitle:
      "Contacts 360°, pipeline de ventes et historique complet des appels, WhatsApp, SMS et emails.",
    image: "/images/visuel-crm.png",
    features: MEGA_PRODUCTS[4].features,
  },
  "agent-ia-vocal": {
    badge: "Agents IA Vocaux & Chat",
    title: "Un assistant toujours disponible pour vos clients",
    subtitle:
      "Répondez 24h/24, qualifiez vos prospects automatiquement et transférez vers un conseiller humain.",
    image: "/images/visuel-agents-ia.png",
    features: MEGA_PRODUCTS[5].features,
  },
  analytics: {
    badge: "Analytics & Supervision",
    title: "Pilotez votre performance en temps réel",
    subtitle:
      "Mesurez le volume d'appels, les temps de réponse, la délivrabilité et les conversions de votre équipe.",
    image: "/images/noormarket-multicanal-overview.png",
    features: MEGA_PRODUCTS[4].features,
  },
  "numeros-virtuels": {
    badge: "Numéros Virtuels",
    title: "Soyez joignable localement et à l'international",
    subtitle:
      "Renseignez-vous sur la disponibilité des numéros fixes et mobiles au Sénégal.",
    image: "/images/visuel-appels.png",
    features: MEGA_PRODUCTS[0].features,
  },
  securite: {
    badge: "Sécurité & Conformité",
    title: "Une infrastructure fiable et sécurisée",
    subtitle:
      "Chiffrement des communications, contrôle d'accès par rôle et haute disponibilité SLA 99,9 %.",
    image: "/images/visuel-crm.png",
    features: MEGA_PRODUCTS[4].features,
  },
  support: {
    badge: "Support Client",
    title: "Un accompagnement local et réactif",
    subtitle:
      "Notre équipe vous accompagne en français pour le déploiement et la formation.",
    image: "/images/home-support.jpg",
    features: MEGA_PRODUCTS[0].features,
  },
};

export function ProductDetailPage() {
  const { slug = "telephonie-cloud" } = useParams();
  const item = EXTRA_PRODUCT_DETAILS[slug] ?? EXTRA_PRODUCT_DETAILS["telephonie-cloud"];

  useEffect(() => {
    document.title = `${item.badge} | Noormarket`;
    window.scrollTo(0, 0);
  }, [item.badge]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <Pill tone="secondary" className="mb-4">
                <Sparkles className="mr-2 h-4 w-4 text-primary" />
                {item.badge}
              </Pill>
              <h1 className="text-4xl font-black leading-tight text-foreground sm:text-5xl">
                {item.title}
              </h1>
              <p className="mt-4 text-lg text-muted-foreground">{item.subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="font-bold">
                  <Link to="/demo-gratuite">
                    Essayer gratuitement 7 jours <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-card font-bold">
                  <Link to="/tarifs">Voir les tarifs</Link>
                </Button>
              </div>
            </div>
            <Panel className="overflow-hidden p-3 shadow-large">
              <img
                src={item.image}
                alt={item.title}
                className="h-auto w-full rounded-lg object-cover"
              />
            </Panel>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {item.features.map((feat) => (
              <Panel key={feat.title} className="p-6">
                <CheckCircle2 className="mb-3 h-6 w-6 text-brand-bright" />
                <h2 className="text-base font-bold text-foreground">{feat.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{feat.text}</p>
              </Panel>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function ContactPage() {
  const { notify } = useNotify();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [deliveryFailed, setDeliveryFailed] = useState(false);

  useEffect(() => {
    document.title = "Contact | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSending(true);
    setDeliveryFailed(false);
    try {
      await submitInquiry("contact", { name, email, phone, message });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      notify({ title: "Message transmis à notre équipe." });
    } catch {
      setDeliveryFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-28 pb-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="home-badge">● Contact</span>
            <h1 className="mt-4 text-4xl font-black text-foreground">
              Parlons de votre communication client
            </h1>
            <p className="mt-4 text-muted-foreground">
              Une question sur nos offres, les numéros locaux au Sénégal ou nos intégrations ?
              Échangez directement avec notre équipe.
            </p>
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <Phone className="h-5 w-5 text-primary" />
                +225 07 78 31 83 86
              </div>
              <div className="flex items-center gap-3 text-sm font-medium">
                <Mail className="h-5 w-5 text-primary" />
                contact@tooani.com
              </div>
              <div className="flex items-center gap-3 text-sm font-medium">
                <MapPin className="h-5 w-5 text-primary" />
                Sénégal
              </div>
            </div>
          </div>

          <Panel className="p-6 sm:p-8">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <FieldLabel htmlFor="c-name">Nom complet *</FieldLabel>
                <TextField
                  id="c-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <FieldLabel htmlFor="c-email">Email professionnel *</FieldLabel>
                <TextField
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <FieldLabel htmlFor="c-phone">Téléphone</FieldLabel>
                <TextField
                  id="c-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <FieldLabel htmlFor="c-msg">Message *</FieldLabel>
                <TextAreaField
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>
              {deliveryFailed && (
                <p role="alert" className="text-sm text-muted-foreground">
                  Le message n’a pas été transmis.{" "}
                  <a className="underline" href={inquiryEmail("Contact Noormarket", [
                    `Nom : ${name}`, `E-mail : ${email}`, `Téléphone : ${phone}`, message,
                  ])}>Ouvrir un e-mail prérempli</a>
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={sending}>
                {sending ? "Envoi..." : "Envoyer le message"}
              </Button>
            </form>
          </Panel>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function GenericInfoPage({
  badge,
  title,
  description,
  cards,
}: {
  badge: string;
  title: string;
  description: string;
  cards: { title: string; text: string; icon?: typeof BookOpen }[];
}) {
  useEffect(() => {
    document.title = `${title} | Noormarket`;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="home-badge">● {badge}</span>
          <h1 className="mt-4 max-w-3xl text-4xl font-black text-foreground">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{description}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon ?? FileText;
              return (
                <Panel key={card.title} className="p-6">
                  <Icon className="mb-4 h-6 w-6 text-primary" />
                  <h2 className="text-lg font-bold text-foreground">{card.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.text}</p>
                </Panel>
              );
            })}
          </div>
          <div className="mt-12">
            <Button asChild size="lg">
              <Link to="/demo-gratuite">
                Démarrer mon essai gratuit 7 jours <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function AboutPage() {
  return (
    <GenericInfoPage
      badge="À propos"
      title="La communication intelligente pensée pour les PME africaines"
      description="L'équipe Noormarket réunit téléphonie cloud, WhatsApp Business, SMS, CRM et IA conversationnelle pour aider les entreprises d'Afrique de l'Ouest à accélérer leur croissance."
      cards={[
        {
          icon: Users,
          title: "+50 entreprises accompagnées",
          text: "Des PME et fintechs de référence comme Payme Finance, EasyTransfert, Jèko ou Legafrik.",
        },
        {
          icon: ShieldCheck,
          title: "Infrastructure locale & fiable",
          text: "Téléphonie cloud pour les équipes au Sénégal, qualité audio HD et SLA 99,9 %.",
        },
        {
          icon: Headphones,
          title: "Support de proximité",
          text: "Déploiement accompagné en 24h et formation continue de vos équipes en français.",
        },
      ]}
    />
  );
}

export function PartnersPage() {
  return (
    <GenericInfoPage
      badge="Partenaires"
      title="Développez votre activité avec le programme partenaires Noormarket"
      description="Devenez partenaire commercial ou intégrateur technique et proposez la plateforme leader de téléphonie cloud et relation client en Afrique."
      cards={[
        {
          icon: Briefcase,
          title: "Partenaire Commercial",
          text: "Recommandez Noormarket à votre réseau d'entreprises et percevez des commissions récurrentes.",
        },
        {
          icon: Award,
          title: "Partenaire Intégrateur",
          text: "Connectez nos APIs voix, WhatsApp et SMS aux ERP et CRM de vos clients.",
        },
        {
          icon: Headphones,
          title: "Accompagnement dédié",
          text: "Accès sandbox, support technique prioritaire et ressources co-marketing.",
        },
      ]}
    />
  );
}

export function ResourcesPage({ section = "Ressources" }: { section?: string }) {
  return (
    <GenericInfoPage
      badge={section}
      title={`${section} Noormarket`}
      description="Guides pratiques, cas clients détaillés et documentation API pour tirer le maximum de votre communication multicanale."
      cards={[
        {
          icon: BookOpen,
          title: "Guides Téléphonie & WhatsApp",
          text: "Bonnes pratiques pour déployer votre standard cloud et la WhatsApp Business API au Sénégal.",
        },
        {
          icon: Users,
          title: "Cas clients vérifiés",
          text: "Découvrez comment Payme Finance et EasyTransfert centralisent leurs échanges clients avec Noormarket.",
        },
        {
          icon: FileText,
          title: "Documentation API & Webhooks",
          text: "Intégrez l'envoi de SMS OTP, les événements d'appel et le CRM en quelques minutes.",
        },
      ]}
    />
  );
}

export function CreditsPricingPage() {
  return (
    <GenericInfoPage
      badge="Crédits rechargeables"
      title="Tarifs des crédits de communication"
      description="Rechargez vos crédits d'appels, SMS et WhatsApp en FCFA selon votre volume d'activité."
      cards={[
        {
          icon: Phone,
          title: "Minutes locales au Sénégal",
          text: "55 FCFA / minute au-delà du forfait inclus, avec packs dégressifs pour les grands volumes.",
        },
        {
          icon: Sparkles,
          title: "SMS & OTP",
          text: "Envois transactionnels et campagnes marketing vers tous les opérateurs en Afrique de l'Ouest.",
        },
        {
          icon: ShieldCheck,
          title: "Sans expiration surprise",
          text: "Suivi en temps réel de votre consommation directement depuis votre tableau de bord.",
        },
      ]}
    />
  );
}

export function LegalPage({ kind }: { kind: "cgu" | "privacy" }) {
  const isCgu = kind === "cgu";
  return (
    <GenericInfoPage
      badge={isCgu ? "Conditions Générales" : "Confidentialité"}
      title={
        isCgu
          ? "Conditions Générales d'Utilisation (CGU)"
          : "Politique de confidentialité et gestion des cookies"
      }
      description={
        isCgu
          ? "Les présentes conditions régissent l'accès et l'utilisation des services cloud Noormarket pour les entreprises."
          : "Noormarket s'engage à protéger vos données personnelles et les échanges de vos clients conformément aux réglementations applicables."
      }
      cards={[
        {
          icon: ShieldCheck,
          title: "Sécurité des données",
          text: "Toutes les communications et données CRM sont chiffrées en transit et au repos.",
        },
        {
          icon: FileText,
          title: "Sans engagement caché",
          text: "L'essai de 7 jours est entièrement gratuit et résiliable sans frais à tout moment.",
        },
        {
          icon: Mail,
          title: "Contact DPO & Support",
          text: "Pour toute question relative à vos données : contact@tooani.com.",
        },
      ]}
    />
  );
}
