import { inquiryEmail, submitInquiry } from "@/lib/inquiries";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Instagram,
  Link2,
  Mail,
  MessageSquare,
  Phone,
  Shield,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel, Pill } from "@/components/ui/Surface";
import {
  FieldLabel,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { InteractiveDemoWidget } from "@/components/InteractiveDemoWidget";
import { Footer, Header } from "@/components/SiteChrome";

const CHANNEL_PILLS = [
  { icon: Phone, label: "Appels" },
  { icon: MessageSquare, label: "WhatsApp" },
  { icon: MessageSquare, label: "SMS" },
  { icon: Mail, label: "Email" },
  { icon: Instagram, label: "Instagram" },
  { icon: Link2, label: "Chat Web" },
];

const PLATFORM_CARDS = [
  {
    img: "/images/visuel-appels.png",
    title: "Appels",
    text: "Standard cloud, numéros locaux et historique complet.",
  },
  {
    img: "/images/visuel-whatsapp.png",
    title: "WhatsApp",
    text: "Toute l'équipe répond depuis un seul numéro WhatsApp Business.",
  },
  {
    img: "/images/visuel-sms.png",
    title: "SMS",
    text: "Campagnes et rappels envoyés en quelques clics.",
  },
  {
    img: "/images/visuel-crm.png",
    title: "CRM",
    text: "Chaque client et chaque échange au même endroit.",
  },
  {
    img: "/images/visuel-agents-ia.png",
    title: "Agents IA",
    text: "Des réponses 24h/24, même quand l'équipe est occupée.",
  },
];

const TRIAL_STEPS = [
  {
    day: "Jour 1",
    title: "Démo et configuration",
    text: "Un expert vous montre Noormarket et configure vos canaux avec vous.",
  },
  {
    day: "Jours 2 à 6",
    title: "Testez avec votre équipe",
    text: "Recevez vos appels et messages réels, gratuitement.",
  },
  {
    day: "Jour 7",
    title: "Bilan et choix",
    text: "On fait le point ensemble. Vous choisissez l'offre, ou vous arrêtez.",
  },
];

const DEMO_FAQ = [
  {
    q: "Dois-je m'engager ?",
    a: "Non. L'essai de 7 jours est gratuit et sans engagement.",
  },
  {
    q: "Faut-il une carte bancaire ?",
    a: "Non, aucune information de paiement n'est demandée pour l'essai.",
  },
  {
    q: "Quels numéros sont disponibles ?",
    a: "Contactez-nous pour connaître la disponibilité des numéros locaux au Sénégal.",
  },
];

const INCLUDED_BENEFITS = [
  "Démonstration personnalisée de 30 minutes adaptée aux défis africains",
  "Configuration spécifique à votre marché local",
  "7 jours d'essai gratuit sur vos vrais appels et messages",
  "Formation de votre équipe incluse",
  "Analyse ROI basée sur les coûts locaux de communication",
  "Aucun engagement",
];

const EMPLOYEE_OPTIONS = [
  { value: "1-10", label: "TPE (1-10 employés)" },
  { value: "11-50", label: "PME (11-50 employés)" },
  { value: "51-200", label: "Moyenne entreprise (51-200 employés)" },
  { value: "201-1000", label: "Grande entreprise (201-1000 employés)" },
  { value: "1000+", label: "Très grande entreprise (1000+ employés)" },
];

const SECTOR_OPTIONS = [
  { value: "ecommerce", label: "E-commerce / Retail" },
  { value: "finance", label: "Services financiers / Banque" },
  { value: "sante", label: "Santé / Médical" },
  { value: "immobilier", label: "Immobilier" },
  { value: "education", label: "Éducation / Formation" },
  { value: "transport", label: "Transport / Logistique" },
  { value: "telecom", label: "Télécommunications" },
  { value: "agriculture", label: "Agriculture / Agrobusiness" },
  { value: "autre", label: "Autre" },
];

interface DemoFormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  employees: string;
  sector: string;
  needs: string;
}

const INITIAL_FORM: DemoFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  employees: "",
  sector: "",
  needs: "",
};

export function DemoGratuitePage() {
  const { notify } = useNotify();
  const [submitting, setSubmitting] = useState(false);
  const [deliveryFailed, setDeliveryFailed] = useState(false);
  const [form, setForm] = useState<DemoFormState>(INITIAL_FORM);
  const [lastSubmitted, setLastSubmitted] = useState<(DemoFormState & { createdAt: string }) | null>(
    null
  );

  useEffect(() => {
    document.title = "Essai gratuit 7 jours + démo offerte | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  const updateField = (key: keyof DemoFormState, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSubmitting(true);
    setDeliveryFailed(false);

    try {
      await submitInquiry("demo", form);
      const record = { ...form, createdAt: new Date().toISOString() };
      setLastSubmitted(record);
      setForm(INITIAL_FORM);
      notify({
        title: "Demande envoyée avec succès !",
        description:
          "Notre équipe vous contactera sous 24h pour planifier votre démonstration personnalisée.",
      });
    } catch {
      setDeliveryFailed(true);
      notify({
        title: "Erreur lors de l'envoi",
        description: "Une erreur s'est produite. Veuillez réessayer ou nous contacter directement.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-28 pb-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="min-w-0 text-center lg:text-left">
            <Pill tone="secondary" className="mb-4">
              <Sparkles className="mr-2 h-4 w-4" />
              Essai gratuit 7 jours
            </Pill>
            <h1 className="mb-5 text-4xl font-bold leading-tight text-foreground md:text-5xl">
              Testez Noormarket gratuitement <span className="text-primary">pendant 7 jours</span>
            </h1>
            <p className="mb-6 text-lg text-muted-foreground">
              Appels, WhatsApp, SMS, email et réseaux sociaux réunis dans une seule plateforme. Une
              démo offerte, puis 7 jours pour tester avec votre équipe.
            </p>
            <div className="mb-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              {[
                { Icon: Shield, label: "Sans engagement" },
                { Icon: Clock, label: "Prêt en 24 h" },
                { Icon: Headphones, label: "Support en français" },
              ].map(({ Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  {label}
                </span>
              ))}
            </div>
            <Button asChild size="lg">
              <a href="#essai">
                Démarrer mon essai gratuit
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>

          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap justify-center gap-2">
              {CHANNEL_PILLS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </span>
              ))}
            </div>
            <Panel className="overflow-hidden p-2 shadow-xl">
              <img
                src="/images/noormarket-multicanal-overview.png"
                alt="Tous les canaux centralisés dans Noormarket : appels, WhatsApp, SMS, email, Instagram, chat web"
                className="h-auto w-full rounded-md"
              />
            </Panel>
          </div>
        </div>
      </section>

      {/* Interactive Guided Demo Sandbox (no signup required) */}
      <section className="pb-8">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <InteractiveDemoWidget />
        </div>
      </section>

      {/* Channels 5-Card Grid */}
      <section className="py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-3 text-center text-3xl font-bold text-foreground">
            Tous vos canaux, une seule plateforme
          </h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-muted-foreground">
            Voici ce que vous testerez pendant vos 7 jours.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {PLATFORM_CARDS.map((card) => (
              <Panel
                key={card.title}
                className="overflow-hidden transition-shadow hover:shadow-lg"
              >
                <div className="aspect-[4/3] bg-muted">
                  <img
                    src={card.img}
                    alt={`Noormarket ${card.title}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-foreground">{card.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>
                </div>
              </Panel>
            ))}
          </div>
        </div>
      </section>

      {/* 7-Day Trial Timeline */}
      <section className="bg-primary/5 py-16">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-3xl font-bold text-foreground">
            Vos 7 jours d'essai
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {TRIAL_STEPS.map((step, index) => (
              <Panel key={step.day} className="p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {index + 1}
                </div>
                <p className="text-sm font-semibold text-primary">{step.day}</p>
                <h3 className="mt-1 text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </Panel>
            ))}
          </div>
        </div>
      </section>

      {/* Trial Form + Right Info Column */}
      <section id="essai" className="scroll-mt-24 py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-w-0 items-start gap-12 lg:grid-cols-2">
            <Panel className="min-w-0 p-5 sm:p-8">
              <div className="mb-8">
                <h2 className="mb-2 text-2xl font-bold text-foreground">
                  Démarrez votre essai gratuit de 7 jours
                </h2>
                <p className="text-muted-foreground">
                  Complétez ce formulaire et notre équipe d'experts vous contactera sous 24h pour
                  organiser une démonstration adaptée à vos besoins spécifiques
                </p>
              </div>

              {deliveryFailed && (
                <p role="alert" className="mb-4 text-sm text-muted-foreground">
                  La demande n’a pas été transmise.{" "}
                  <a className="underline" href={inquiryEmail("Demande de démonstration Noormarket", [
                    `Nom : ${form.firstName} ${form.lastName}`, `E-mail : ${form.email}`,
                    `Téléphone : ${form.phone}`, `Entreprise : ${form.company}`,
                    `Effectif : ${form.employees}`, `Secteur : ${form.sector}`, `Besoins : ${form.needs}`,
                  ])}>Ouvrir un e-mail prérempli</a>
                </p>
              )}
              {lastSubmitted && (
                <div className="mb-6 rounded-xl border border-brand-bright/30 bg-home-mint p-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-primary">
                        Demande enregistrée pour {lastSubmitted.company}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Merci {lastSubmitted.firstName} {lastSubmitted.lastName} — un conseiller
                        vous contactera à {lastSubmitted.email} / {lastSubmitted.phone}.
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline" className="shrink-0 bg-card">
                      <Link to="/connexion">Tester la console</Link>
                    </Button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <FieldLabel htmlFor="firstName">Prénom *</FieldLabel>
                    <TextField
                      id="firstName"
                      value={form.firstName}
                      onChange={(e) => updateField("firstName", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel htmlFor="lastName">Nom *</FieldLabel>
                    <TextField
                      id="lastName"
                      value={form.lastName}
                      onChange={(e) => updateField("lastName", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="email">Email professionnel *</FieldLabel>
                  <TextField
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="phone">Téléphone *</FieldLabel>
                  <TextField
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="company">Entreprise *</FieldLabel>
                  <TextField
                    id="company"
                    value={form.company}
                    onChange={(e) => updateField("company", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="employees">Taille de votre entreprise</FieldLabel>
                  <SelectField
                    id="employees"
                    value={form.employees}
                    onValueChange={(val) => updateField("employees", val)}
                    options={EMPLOYEE_OPTIONS}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="sector">Secteur d'activité</FieldLabel>
                  <SelectField
                    id="sector"
                    value={form.sector}
                    onValueChange={(val) => updateField("sector", val)}
                    options={SECTOR_OPTIONS}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel htmlFor="needs">
                    Décrivez vos défis de communication actuels
                  </FieldLabel>
                  <TextAreaField
                    id="needs"
                    value={form.needs}
                    onChange={(e) => updateField("needs", e.target.value)}
                    placeholder="Ex: Coûts d'appels internationaux élevés, difficulté à gérer WhatsApp Business, besoin d'un centre d'appels virtuel..."
                    rows={4}
                  />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  <Phone className="mr-2 h-4 w-4" />
                  {submitting ? "Envoi en cours..." : "Démarrer mon essai gratuit de 7 jours"}
                </Button>
              </form>
            </Panel>

            <div className="min-w-0 space-y-8">
              <div>
                <h3 className="mb-6 text-2xl font-bold text-foreground">Ce que vous obtiendrez</h3>
                <div className="space-y-4">
                  {INCLUDED_BENEFITS.map((benefit) => (
                    <div key={benefit} className="flex items-start space-x-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                      <span className="text-foreground">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Panel className="border-primary/10 bg-primary/5 p-6">
                <div className="space-y-4 text-center">
                  <Headphones className="mx-auto h-12 w-12 text-primary" />
                  <h4 className="text-lg font-semibold text-foreground">
                    Besoin d'aide immédiate ?
                  </h4>
                  <p className="text-muted-foreground">
                    Notre équipe d'experts africains est disponible pour répondre à vos questions en
                    français, anglais ou arabe
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2">
                      <Phone className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">+225 07 78 31 83 86</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Mail className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">demo@tooani.com</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">
                        WhatsApp: +225 07 78 31 83 86
                      </span>
                    </div>
                  </div>
                </div>
              </Panel>

              <div className="grid grid-cols-2 gap-4">
                <Panel className="p-4 text-center">
                  <div className="mb-1 text-2xl font-bold text-primary">+50</div>
                  <div className="text-sm text-muted-foreground">Entreprises africaines</div>
                </Panel>
                <Panel className="p-4 text-center">
                  <div className="mb-1 text-lg font-bold text-primary">Sénégal</div>
                  <div className="text-sm text-muted-foreground">Marché cible</div>
                </Panel>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Logos, FAQ, Bottom CTA */}
      <section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="mb-6 text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Ils nous font confiance
          </p>
          <div className="mb-14 flex flex-wrap items-center justify-center gap-10">
            {[
              { src: "/images/payme.png", alt: "Payme Finance" },
              { src: "/images/easy-transfert.png", alt: "EasyTransfert" },
              { src: "/images/jeko.png", alt: "Jèko" },
            ].map((logo) => (
              <img
                key={logo.alt}
                src={logo.src}
                alt={logo.alt}
                loading="lazy"
                className="h-10 w-auto object-contain"
              />
            ))}
          </div>

          <h2 className="mb-6 text-center text-2xl font-bold text-foreground">
            Questions fréquentes
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {DEMO_FAQ.map((item) => (
              <Panel key={item.q} className="p-5">
                <h3 className="font-bold text-foreground">{item.q}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
              </Panel>
            ))}
          </div>

          <div className="mt-14 rounded-2xl bg-primary p-8 text-center text-primary-foreground">
            <h2 className="text-2xl font-bold md:text-3xl">
              Prêt à centraliser vos échanges clients ?
            </h2>
            <p className="mt-2 opacity-90">7 jours gratuits, sans engagement.</p>
            <Button asChild size="lg" variant="secondary" className="mt-6">
              <a href="#essai">Démarrer mon essai gratuit</a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
