import { FormEvent, useState } from "react";
import {
  Bot,
  CheckCircle2,
  CreditCard,
  Ear,
  Headphones,
  Instagram,
  Mail,
  MessageCircle,
  MessageSquare,
  Mic,
  Phone,
  PhoneCall,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  StickyNote,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { ChannelType, UnifiedThread } from "@/data/workspaceSeed";

const CHANNEL_BADGE: Record<ChannelType, { label: string; color: string }> = {
  whatsapp: { label: "WhatsApp", color: "bg-emerald-500/15 text-emerald-700" },
  appel: { label: "Appel HD", color: "bg-teal-500/15 text-teal-700" },
  sms: { label: "SMS", color: "bg-rose-500/15 text-rose-700" },
  email: { label: "Email", color: "bg-blue-500/15 text-blue-700" },
  instagram: { label: "Instagram DM", color: "bg-pink-500/15 text-pink-700" },
  tiktok: { label: "TikTok DM", color: "bg-slate-900/10 text-slate-900" },
  messenger: { label: "Messenger", color: "bg-indigo-500/15 text-indigo-700" },
  note: { label: "Note interne", color: "bg-amber-500/20 text-amber-800" },
};

const FILTER_CHANNELS: { id: "all" | ChannelType; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "appel", label: "Appels" },
  { id: "sms", label: "SMS" },
  { id: "email", label: "Email" },
];

export function UnifiedInboxView({
  threads,
  onAddMessage,
  onGenerateSummary,
  onSendPaymentLink,
}: {
  threads: UnifiedThread[];
  onAddMessage: (
    threadId: string,
    channel: ChannelType,
    text: string,
    sender?: "agent" | "ia" | "system",
    meta?: string
  ) => void;
  onGenerateSummary: (threadId: string) => void;
  onSendPaymentLink: (threadId: string, provider: "Wave" | "Orange Money") => void;
}) {
  const { notify } = useNotify();
  const [selectedId, setSelectedId] = useState(threads[0]?.id ?? "");
  const [filter, setFilter] = useState<"all" | ChannelType>("all");
  const [search, setSearch] = useState("");
  const [replyChannel, setReplyChannel] = useState<ChannelType>("whatsapp");
  const [replyText, setReplyText] = useState("");
  const [whisperMode, setWhisperMode] = useState<"off" | "ecoute" | "whisper" | "barge">("off");

  const visibleThreads = threads.filter((t) => {
    const matchChan = filter === "all" || t.channelsUsed.includes(filter);
    const matchSearch =
      !search.trim() ||
      t.contact.toLowerCase().includes(search.toLowerCase()) ||
      t.company.toLowerCase().includes(search.toLowerCase());
    return matchChan && matchSearch;
  });

  const active = threads.find((t) => t.id === selectedId) ?? visibleThreads[0] ?? threads[0];

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!replyText.trim() || !active) return;
    onAddMessage(
      active.id,
      replyChannel,
      replyText.trim(),
      "agent",
      replyChannel === "note" ? "Visible uniquement par l'équipe" : undefined
    );
    setReplyText("");
    notify({
      title:
        replyChannel === "note"
          ? "Note interne ajoutée"
          : `Message envoyé via ${CHANNEL_BADGE[replyChannel].label}`,
    });
  };

  if (!active) return null;

  return (
    <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_330px]">
      {/* Thread list */}
      <Panel className="flex flex-col p-4">
        <div className="relative mb-3">
          <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un contact..."
            className="pl-9"
          />
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {FILTER_CHANNELS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                filter === f.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-foreground hover:bg-secondary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 overflow-y-auto">
          {visibleThreads.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                t.id === active.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-secondary/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-primary">{t.status}</span>
                <span className="text-muted-foreground">{t.lastActivity}</span>
              </div>
              <p className="mt-1 font-bold text-foreground">{t.contact}</p>
              <p className="text-xs text-muted-foreground">
                {t.company} • {t.city}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {t.channelsUsed.map((c) => (
                  <span
                    key={c}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${CHANNEL_BADGE[c].color}`}
                  >
                    {CHANNEL_BADGE[c].label}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </Panel>

      {/* Single Thread Timeline */}
      <Panel className="flex min-h-[560px] flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-foreground">{active.contact}</h2>
              <span className="rounded-full bg-home-mint px-2.5 py-0.5 text-xs font-bold text-primary">
                {active.dealValue}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {active.company} • {active.phone} • Fil unique multi-canaux
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onAddMessage(
                  active.id,
                  "appel",
                  `Appel Click-to-Call vers ${active.phone} (Qualité HD — Enregistrement actif).`,
                  "agent",
                  "Click-to-Call"
                );
                notify({
                  title: `Appel HD lancé vers ${active.contact}`,
                  description: `Ligne locale ${active.phone}`,
                });
              }}
            >
              <PhoneCall className="h-4 w-4 text-primary" /> Appeler
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onSendPaymentLink(active.id, "Wave");
              }}
            >
              <CreditCard className="h-4 w-4 text-primary" /> Lien Wave
            </Button>
          </div>
        </div>

        {/* Supervision Bar (Écoute / Whisper / Intervention) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/40 px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-foreground">
            <Headphones className="h-4 w-4 text-primary" />
            Supervision manager en direct :
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ecoute" as const, icon: Ear, label: "Écoute discrète" },
              { id: "whisper" as const, icon: Mic, label: "Chuchotement (Whisper)" },
              { id: "barge" as const, icon: Phone, label: "Intervention" },
            ].map((mode) => {
              const Icon = mode.icon;
              const isOn = whisperMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    const next = isOn ? "off" : mode.id;
                    setWhisperMode(next);
                    if (next !== "off") {
                      notify({
                        title: `Mode ${mode.label} activé`,
                        description:
                          next === "whisper"
                            ? "Votre conseiller entend vos conseils sans que le client ne les entende."
                            : `Supervision en cours sur ${active.contact}.`,
                      });
                    }
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                    isOn
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-foreground hover:bg-accent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Messages */}
        <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {active.messages.map((msg) => {
            const isOutgoing = msg.sender === "agent" || msg.sender === "ia";
            const isNote = msg.channel === "note";
            return (
              <div
                key={msg.id}
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                  isNote
                    ? "mx-auto border border-amber-300 bg-amber-50 text-amber-950"
                    : isOutgoing
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground"
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-80">
                  <span className="font-bold">
                    {msg.sender === "ia"
                      ? "Agent IA"
                      : msg.sender === "agent"
                      ? "Conseiller"
                      : active.contact}{" "}
                    • {CHANNEL_BADGE[msg.channel].label}
                  </span>
                  <span>{msg.time}</span>
                </div>
                <p>{msg.text}</p>
                {msg.meta && <p className="mt-1 text-[10px] font-semibold opacity-80">{msg.meta}</p>}
              </div>
            );
          })}
        </div>

        {/* Quick AI Suggestions */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {active.aiSuggestions.map((sug, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setReplyText(sug)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-primary/20 bg-home-mint px-2.5 py-1.5 text-left text-xs font-medium text-primary transition hover:bg-primary/10"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{sug}</span>
            </button>
          ))}
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="space-y-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-muted-foreground">Répondre via :</span>
            {(
              [
                { id: "whatsapp", icon: MessageCircle, label: "WhatsApp" },
                { id: "sms", icon: MessageSquare, label: "SMS" },
                { id: "tiktok", icon: Video, label: "TikTok DM" },
                { id: "instagram", icon: Instagram, label: "Instagram" },
                { id: "email", icon: Mail, label: "Email" },
                { id: "note", icon: StickyNote, label: "Note interne" },
              ] as const
            ).map((ch) => {
              const Icon = ch.icon;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setReplyChannel(ch.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-bold transition ${
                    replyChannel === ch.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/60 text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {ch.label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <TextField
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                replyChannel === "note"
                  ? "Ajouter une note interne pour votre équipe..."
                  : `Écrire à ${active.contact} sur ${CHANNEL_BADGE[replyChannel].label}...`
              }
            />
            <Button type="submit">
              <Send className="h-4 w-4" /> Envoyer
            </Button>
          </div>
        </form>
      </Panel>

      {/* AI Copilote 3 temps & CRM 360 */}
      <Panel className="space-y-4 p-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Bot className="h-5 w-5 text-primary" />
          <div>
            <h3 className="text-sm font-black text-foreground">Copilote IA 3 temps</h3>
            <p className="text-[11px] text-muted-foreground">Avant • Pendant • Après l'échange</p>
          </div>
        </div>

        <div className="rounded-xl bg-secondary/50 p-3 text-xs">
          <p className="font-black uppercase text-primary">1. Avant — Contexte CRM</p>
          <p className="mt-1 leading-relaxed text-foreground">{active.aiBeforeSummary}</p>
        </div>

        <div className="rounded-xl bg-home-mint p-3 text-xs">
          <p className="font-black uppercase text-primary">2. Pendant — Analyse temps réel</p>
          <p className="mt-1 text-foreground">
            Sentiment détecté : <strong>{active.sentiment}</strong> • Conseiller :{" "}
            <strong>{active.assignedTo}</strong>
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-3 text-xs">
          <p className="font-black uppercase text-primary">3. Après — Résumé & CRM auto</p>
          {active.aiAfterSummary ? (
            <p className="mt-1.5 leading-relaxed text-foreground">{active.aiAfterSummary}</p>
          ) : (
            <p className="mt-1 text-muted-foreground">
              Générez un compte-rendu structuré et synchronisez HubSpot/CRM en 1 clic.
            </p>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-3 w-full"
            onClick={() => onGenerateSummary(active.id)}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Générer résumé & MAJ CRM
          </Button>
        </div>

        {active.shopifyOrder && (
          <div className="rounded-xl border border-border bg-background p-3 text-xs">
            <p className="flex items-center gap-1.5 font-black text-foreground">
              <ShoppingBag className="h-4 w-4 text-primary" />
              E-commerce ({active.shopifyOrder.orderId})
            </p>
            <p className="mt-1 text-muted-foreground">
              Montant : <strong>{active.shopifyOrder.total}</strong> • Statut :{" "}
              <span className="font-bold text-primary">{active.shopifyOrder.status}</span>
            </p>
            {active.shopifyOrder.status === "Panier abandonné" && (
              <Button
                type="button"
                size="sm"
                className="mt-2.5 w-full"
                onClick={() => onSendPaymentLink(active.id, "Orange Money")}
              >
                Relancer panier + Orange Money
              </Button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-lg bg-primary/5 p-2.5 text-[11px] font-semibold text-primary">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Synchronisé avec HubSpot CRM & Serveur MCP
        </div>
      </Panel>
    </div>
  );
}
