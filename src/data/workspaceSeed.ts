export type ChannelType =
  | "whatsapp"
  | "appel"
  | "sms"
  | "email"
  | "instagram"
  | "tiktok"
  | "messenger"
  | "note";

export interface ThreadMessage {
  id: string;
  sender: "client" | "agent" | "ia" | "system";
  channel: ChannelType;
  text: string;
  time: string;
  meta?: string;
}

export interface UnifiedThread {
  id: string;
  contact: string;
  phone: string;
  company: string;
  city: string;
  primaryChannel: ChannelType;
  channelsUsed: ChannelType[];
  status: "Nouveau prospect" | "En cours" | "Qualifié IA" | "Client VIP";
  sentiment: "Positif" | "Neutre" | "Urgent";
  dealValue: string;
  assignedTo: string;
  lastActivity: string;
  aiBeforeSummary: string;
  aiSuggestions: string[];
  aiAfterSummary?: string;
  shopifyOrder?: {
    orderId: string;
    total: string;
    status: "Panier abandonné" | "En livraison" | "Confirmée";
  };
  messages: ThreadMessage[];
}

export interface DialerLead {
  id: string;
  name: string;
  company: string;
  phone: string;
  city: string;
  source: string;
  status: "À appeler" | "Répondu" | "Appel manqué" | "Qualifié";
  lastNote: string;
}

export interface QueueAgent {
  id: string;
  name: string;
  kind: "Humain" | "Agent IA";
  status: "Disponible" | "En appel" | "Traitement IA";
  activeCalls: number;
  resolvedToday: number;
  specialty: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: "CRM" | "E-commerce" | "Paiement Afrique" | "IA & MCP" | "Automatisation";
  description: string;
  badge: string;
  connected: boolean;
}

export interface MobileMoneyTx {
  id: string;
  type: "Paiement Mobile Money" | "Envoi Airtime";
  provider: "Wave" | "Orange Money" | "MTN MoMo" | "Moov";
  recipient: string;
  amount: string;
  status: "Confirmé" | "En attente";
  time: string;
}

export const INITIAL_THREADS: UnifiedThread[] = [
  {
    id: "t1",
    contact: "Kouamé Yao",
    phone: "+225 07 08 42 19 30",
    company: "Ivoire Distribution",
    city: "Abidjan, CI",
    primaryChannel: "whatsapp",
    channelsUsed: ["tiktok", "whatsapp", "appel"],
    status: "Qualifié IA",
    sentiment: "Positif",
    dealValue: "240 000 FCFA/mois",
    assignedTo: "Aminata K.",
    lastActivity: "Il y a 2 min",
    aiBeforeSummary:
      "Prospect entré via TikTok DM, qualifié par l'Agent IA pour 12 postes Business à Abidjan. Souhaite un numéro local +225 et intégration HubSpot.",
    aiSuggestions: [
      "Bonjour Kouamé, votre numéro local +225 est activable en 24h avec 7 jours d'essai gratuit.",
      "Je vous envoie le lien de paiement Wave / Orange Money pour réserver vos 12 licences Business.",
      "Souhaitez-vous un appel de démonstration de 15 min avec notre expert à Abidjan aujourd'hui ?",
    ],
    shopifyOrder: {
      orderId: "#CMD-4821",
      total: "185 000 FCFA",
      status: "Confirmée",
    },
    messages: [
      {
        id: "m1",
        sender: "client",
        channel: "tiktok",
        text: "Bonjour, j'ai vu votre vidéo sur la téléphonie cloud en Côte d'Ivoire !",
        time: "09:12",
      },
      {
        id: "m2",
        sender: "ia",
        channel: "whatsapp",
        text: "Agent IA : Bonjour Kouamé ! Merci pour votre intérêt. Combien de conseillers compte votre équipe ?",
        time: "09:13",
        meta: "Réponse auto 24/7 (< 3s)",
      },
      {
        id: "m3",
        sender: "client",
        channel: "whatsapp",
        text: "Nous sommes 12 commerciaux à Abidjan et nous voulons centraliser WhatsApp + appels.",
        time: "09:15",
      },
      {
        id: "m4",
        sender: "agent",
        channel: "appel",
        text: "Appel sortant HD (02:18) — Qualification confirmée, envoi du devis Business annuel (-17%).",
        time: "09:24",
        meta: "Enregistré & Transcrit",
      },
    ],
  },
  {
    id: "t2",
    contact: "Fatou Diallo",
    phone: "+221 77 542 11 08",
    company: "Teranga Mode Dakar",
    city: "Dakar, SN",
    primaryChannel: "instagram",
    channelsUsed: ["instagram", "whatsapp", "sms"],
    status: "En cours",
    sentiment: "Urgent",
    dealValue: "95 000 FCFA",
    assignedTo: "Moussa S.",
    lastActivity: "Il y a 6 min",
    aiBeforeSummary:
      "Cliente e-commerce WooCommerce avec un panier abandonné (#CMD-4899) et question sur la livraison express à Dakar.",
    aiSuggestions: [
      "Bonjour Fatou ! Votre commande #CMD-4899 est prête. Voici le lien Wave pour finaliser en 1 clic.",
      "La livraison à Dakar s'effectue sous 24h. Vous recevrez le suivi par SMS et WhatsApp.",
    ],
    shopifyOrder: {
      orderId: "#CMD-4899",
      total: "95 000 FCFA",
      status: "Panier abandonné",
    },
    messages: [
      {
        id: "m21",
        sender: "client",
        channel: "instagram",
        text: "Hello ! Est-ce que le paiement par Wave fonctionne pour ma commande sur votre boutique ?",
        time: "10:02",
      },
      {
        id: "m22",
        sender: "ia",
        channel: "sms",
        text: "Relance panier abandonné WooCommerce envoyée automatiquement par SMS.",
        time: "10:05",
        meta: "Trigger E-commerce",
      },
    ],
  },
  {
    id: "t3",
    contact: "Aïcha Koné",
    phone: "+225 05 64 21 90 12",
    company: "Payme Finance",
    city: "Abidjan, CI",
    primaryChannel: "appel",
    channelsUsed: ["appel", "email", "messenger"],
    status: "Client VIP",
    sentiment: "Positif",
    dealValue: "450 000 FCFA/mois",
    assignedTo: "Direction Compte",
    lastActivity: "Il y a 18 min",
    aiBeforeSummary:
      "Compte Enterprise actif (25 agents). Demande l'activation du menu USSD *380# pour le suivi crédit sans internet.",
    aiSuggestions: [
      "Bonjour Aïcha, votre passerelle USSD *380# est prête en pré-production. On la valide ensemble ?",
      "Je vous transmets le rapport analytique hebdomadaire par email dès maintenant.",
    ],
    messages: [
      {
        id: "m31",
        sender: "client",
        channel: "messenger",
        text: "Bonjour l'équipe, nous aimerions tester l'option USSD pour nos clients en zone rurale.",
        time: "08:40",
      },
      {
        id: "m32",
        sender: "agent",
        channel: "email",
        text: "Email envoyé : Architecture USSD + Webhook CRM Payme Finance.",
        time: "08:52",
      },
    ],
  },
];

export const INITIAL_DIALER_LEADS: DialerLead[] = [
  {
    id: "d1",
    name: "Jean-Marc Bamba",
    company: "LogisTrans CI",
    phone: "+225 07 49 12 88 01",
    city: "Abidjan",
    source: "Formulaire Démo",
    status: "À appeler",
    lastNote: "Souhaite 8 numéros locaux + SVI",
  },
  {
    id: "d2",
    name: "Mariama Ndiaye",
    company: "Sénégal Fintech Hub",
    phone: "+221 78 301 45 20",
    city: "Dakar",
    source: "Campagne LinkedIn",
    status: "À appeler",
    lastNote: "Besoin SMS OTP + API WhatsApp",
  },
  {
    id: "d3",
    name: "Oumar Traoré",
    company: "AgriTech Mali",
    phone: "+223 76 19 84 03",
    city: "Bamako",
    source: "TikTok Ads",
    status: "À appeler",
    lastNote: "Demande menu USSD agriculteurs",
  },
  {
    id: "d4",
    name: "Clarisse Kouassi",
    company: "Clinique Espoir",
    phone: "+225 01 40 22 77 19",
    city: "Abidjan",
    source: "Site Web",
    status: "Qualifié",
    lastNote: "Rappels rendez-vous WhatsApp + IA",
  },
];

export const INITIAL_QUEUE_AGENTS: QueueAgent[] = [
  {
    id: "qa1",
    name: "Agent IA Vocal — Nadia",
    kind: "Agent IA",
    status: "Traitement IA",
    activeCalls: 4,
    resolvedToday: 68,
    specialty: "Qualification 24/7, Prise de RDV, FR/Dioula",
  },
  {
    id: "qa2",
    name: "Agent IA Chat — Kofi",
    kind: "Agent IA",
    status: "Traitement IA",
    activeCalls: 7,
    resolvedToday: 112,
    specialty: "WhatsApp, TikTok, Instagram & Paniers Shopify",
  },
  {
    id: "qa3",
    name: "Aminata Koné",
    kind: "Humain",
    status: "Disponible",
    activeCalls: 1,
    resolvedToday: 24,
    specialty: "Grands comptes & Téléphonie Cloud",
  },
  {
    id: "qa4",
    name: "Moussa Sarr",
    kind: "Humain",
    status: "En appel",
    activeCalls: 1,
    resolvedToday: 19,
    specialty: "Support technique & Intégrations API",
  },
];

export const INTEGRATIONS_CATALOG: IntegrationItem[] = [
  {
    id: "hubspot",
    name: "HubSpot CRM",
    category: "CRM",
    description: "Synchronisation bidirectionnelle des contacts, appels, enregistrements et deals.",
    badge: "Natif",
    connected: true,
  },
  {
    id: "salesforce",
    name: "Salesforce",
    category: "CRM",
    description: "Remontée de fiche automatique à la sonnerie et journalisation des appels IA.",
    badge: "Enterprise",
    connected: false,
  },
  {
    id: "zoho",
    name: "Zoho CRM",
    category: "CRM",
    description: "Click-to-Call et historique WhatsApp directement dans vos fiches Zoho.",
    badge: "Natif",
    connected: true,
  },
  {
    id: "shopify",
    name: "Shopify",
    category: "E-commerce",
    description: "Relance automatique des paniers abandonnés et notifications de livraison WhatsApp/SMS.",
    badge: "Populaire",
    connected: true,
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    category: "E-commerce",
    description: "Confirmation de commande et envoi de lien de paiement Mobile Money automatisé.",
    badge: "Plugin WP",
    connected: true,
  },
  {
    id: "wave",
    name: "Wave Business",
    category: "Paiement Afrique",
    description: "Générez et encaissez des liens Wave directement dans les fils WhatsApp et USSD.",
    badge: "Afrique de l'Ouest",
    connected: true,
  },
  {
    id: "orangemoney",
    name: "Orange Money",
    category: "Paiement Afrique",
    description: "Encaissement instantané et confirmation par SMS OTP en Côte d'Ivoire & Sénégal.",
    badge: "Afrique de l'Ouest",
    connected: true,
  },
  {
    id: "mtnmomo",
    name: "MTN MoMo",
    category: "Paiement Afrique",
    description: "Collecte de paiements et décaissement de primes Airtime automatisés.",
    badge: "API Directe",
    connected: false,
  },
  {
    id: "claude-mcp",
    name: "Claude (Serveur MCP)",
    category: "IA & MCP",
    description: "Connectez Claude à vos appels, transcriptions et pipeline CRM via Model Context Protocol.",
    badge: "Nouveau",
    connected: true,
  },
  {
    id: "chatgpt-mcp",
    name: "ChatGPT / OpenAI",
    category: "IA & MCP",
    description: "Interrogez vos performances commerciales et générez des campagnes multicanales.",
    badge: "Connecteur IA",
    connected: false,
  },
  {
    id: "zapier",
    name: "Zapier & Make",
    category: "Automatisation",
    description: "Connectez Noormarket à +250 outils métiers sans écrire une ligne de code.",
    badge: "+250 apps",
    connected: true,
  },
  {
    id: "ussd-gw",
    name: "Passerelle USSD & Airtime",
    category: "Paiement Afrique",
    description: "Menus *380# sans internet et récompenses Airtime multi-opérateurs.",
    badge: "Exclusif Afrique",
    connected: true,
  },
];

export const INITIAL_MM_TXS: MobileMoneyTx[] = [
  {
    id: "tx1",
    type: "Paiement Mobile Money",
    provider: "Wave",
    recipient: "Ivoire Distribution (+225 07 08 42...)",
    amount: "170 000 FCFA",
    status: "Confirmé",
    time: "Aujourd'hui, 09:28",
  },
  {
    id: "tx2",
    type: "Envoi Airtime",
    provider: "Orange Money",
    recipient: "Fatou Diallo (+221 77 542...)",
    amount: "1 000 FCFA",
    status: "Confirmé",
    time: "Hier, 17:14",
  },
];
