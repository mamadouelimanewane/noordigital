import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Plug, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel, Pill } from "@/components/ui/Surface";
import { TextField } from "@/components/ui/FormControls";
import { Footer, Header } from "@/components/SiteChrome";
import { INTEGRATIONS_CATALOG, IntegrationItem } from "@/data/workspaceSeed";

const CATEGORIES = [
  "Toutes",
  "CRM",
  "E-commerce",
  "Paiement Afrique",
  "IA & MCP",
  "Automatisation",
] as const;

export function IntegrationsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Toutes");
  const [items, setItems] = useState<IntegrationItem[]>(INTEGRATIONS_CATALOG);

  useEffect(() => {
    document.title = "Catalogue +250 Intégrations (CRM, Shopify, Mobile Money, MCP) | Noormarket";
    window.scrollTo(0, 0);
  }, []);

  const filtered = items.filter((item) => {
    const matchCat = category === "Toutes" || item.category === category;
    const matchQuery =
      !query.trim() ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  const toggleConnect = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, connected: !it.connected } : it))
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Pill tone="secondary" className="mb-4">
              <Plug className="mr-2 h-4 w-4 text-primary" />
              +250 intégrations & connecteurs IA
            </Pill>
            <h1 className="text-4xl font-black text-foreground sm:text-5xl">
              Connectez Noormarket à <span className="text-primary">tous vos outils métiers</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              CRM, boutiques Shopify/WooCommerce, paiements Mobile Money (Wave, Orange Money, MTN),
              passerelle USSD et serveurs MCP pour Claude & ChatGPT.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                    category === cat
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
              <TextField
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher HubSpot, Wave, MCP..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Panel key={item.id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                      {item.category}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {item.badge}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-black text-foreground">{item.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      item.connected ? "text-brand-bright" : "text-muted-foreground"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {item.connected ? "Connecté" : "Disponible"}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant={item.connected ? "outline" : "default"}
                    onClick={() => toggleConnect(item.id)}
                  >
                    {item.connected ? "Déconnecter" : "Activer"}
                  </Button>
                </div>
              </Panel>
            ))}
          </div>

          <div className="mt-14 rounded-2xl bg-primary p-8 text-center text-primary-foreground sm:p-10">
            <Sparkles className="mx-auto mb-3 h-8 w-8 text-brand-bright" />
            <h2 className="text-2xl font-black sm:text-3xl">
              Testez ces intégrations dans la console interactive
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm opacity-90">
              Simulez les requêtes Claude MCP, la relance panier Shopify et les paiements Wave en
              direct.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" variant="secondary" className="font-bold">
                <Link to="/connexion">
                  Ouvrir la console <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/demo-gratuite">Essai gratuit 7 jours</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
