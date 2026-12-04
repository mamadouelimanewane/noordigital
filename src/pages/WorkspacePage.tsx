import { WorkspaceOrders } from "@/components/orders/WorkspaceOrders";
import { useEffect, useState, type FormEvent } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FieldLabel, TextField } from "@/components/ui/FormControls";
import { Panel } from "@/components/ui/Surface";
import { supabase } from "@/lib/supabase";

type Workspace = { id: string; name: string };
type Membership = { role: "admin" | "supervisor" | "agent"; workspaces: Workspace | null };

const roleLabels = { admin: "Administration", supervisor: "Supervision", agent: "Agent" };

function Account({ client }: { client: SupabaseClient }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [loaded, setLoaded] = useState<{ userId: string; rows: Membership[] } | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [workspaceId, setWorkspaceId] = useState("");
  const userId = session?.user.id;
  const memberships = loaded?.userId === userId ? loaded?.rows ?? null : null;
  const activeMembership = memberships?.find(({ workspaces }) => workspaces?.id === workspaceId);
  const activeWorkspace = activeMembership?.workspaces;

  useEffect(() => {
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) =>
      setSession(next)
    );
    return () => subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    setLoaded(null);
    setLoadError(false);
    if (!userId) return;

    const controller = new AbortController();
    void client.from("workspace_members")
      .select("role, workspaces(id, name)")
      .eq("user_id", userId)
      .abortSignal(controller.signal)
      .returns<Membership[]>()
      .then(({ data, error }) => {
        if (controller.signal.aborted) return;
        if (error) setLoadError(true);
        else setLoaded({ userId, rows: data ?? [] });
      });
    return () => controller.abort();
  }, [client, userId, revision]);

  async function requestLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: new URL("/espace", window.location.origin).href },
      });
      setFeedback(error ? "Le lien n’a pas pu être envoyé. Réessayez dans un instant." :
        "Vérifiez votre boîte e-mail pour ouvrir le lien de connexion.");
    } catch {
      setFeedback("Le service de connexion est momentanément inaccessible.");
    } finally {
      setBusy(false);
    }
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const { error } = await client.rpc("create_workspace", { workspace_name: name.trim() });
      if (error) setFeedback("L’espace n’a pas pu être créé. Vérifiez le nom puis réessayez.");
      else {
        setName("");
        setRevision((value) => value + 1);
        setFeedback("Espace créé.");
      }
    } catch {
      setFeedback("Le service est momentanément inaccessible.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setFeedback("");
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) setFeedback("La déconnexion a échoué. Réessayez.");
      else setLoaded(null);
    } catch {
      setFeedback("La déconnexion a échoué. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  if (session === undefined) return <p role="status">Vérification de la session…</p>;

  return (
    <div className="space-y-5">
      {session ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="break-all text-sm text-muted-foreground">{session.user.email}</p>
            <Button type="button" variant="outline" disabled={busy} onClick={signOut}>Se déconnecter</Button>
          </div>
          {loadError ? (
            <div className="space-y-2">
              <p role="alert">Impossible de charger vos espaces.</p>
              <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>Réessayer</Button>
            </div>
          ) : memberships === null ? (
            <p role="status">Chargement de vos espaces…</p>
          ) : memberships.length ? (
            <ul className="space-y-2">
              {memberships.map(({ role, workspaces }) => workspaces && (
                <li key={workspaces.id} className="flex flex-wrap justify-between gap-2 rounded-md border p-3">
                  <span className="break-all font-semibold">{workspaces.name}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">{roleLabels[role]}</span>
                    <Button type="button" size="sm" variant="outline"
                      aria-pressed={activeWorkspace?.id === workspaces.id}
                      onClick={() => setWorkspaceId(workspaces.id)}>
                      Voir les commandes
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground">Vous n’avez encore aucun espace.</p>}
          {activeWorkspace && userId && (
            <WorkspaceOrders key={userId + activeWorkspace.id} client={client} workspaceId={activeWorkspace.id}
              userId={userId} canCloseCash={activeMembership?.role !== "agent"} />
          )}
          <form onSubmit={createWorkspace} className="space-y-3">
            <FieldLabel htmlFor="workspace-name">Nom de l’entreprise</FieldLabel>
            <TextField id="workspace-name" minLength={2} maxLength={80} required
              value={name} onChange={(event) => setName(event.target.value)} />
            <Button type="submit" disabled={busy || name.trim().length < 2}>Créer un espace</Button>
          </form>
        </>
      ) : (
        <form onSubmit={requestLink} className="space-y-3">
          <FieldLabel htmlFor="workspace-email">Adresse e-mail</FieldLabel>
          <TextField id="workspace-email" type="email" autoComplete="email" required maxLength={254}
            value={email} onChange={(event) => setEmail(event.target.value)} />
          <Button type="submit" disabled={busy}>Recevoir un lien de connexion</Button>
        </form>
      )}
      {feedback && <p role="status" className="text-sm text-muted-foreground">{feedback}</p>}
    </div>
  );
}

export function WorkspacePage() {
  useEffect(() => { document.title = "Espace entreprise | Noormarket"; }, []);
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-12">
      <Link to="/" aria-label="Noormarket, accueil">
        <img src="/images/noormarket-logo.svg" alt="Noormarket" className="mb-6 h-8" />
      </Link>
      <Panel className="space-y-5 p-6">
        <h1 className="text-2xl font-bold">Espace entreprise</h1>
        {supabase ? <Account client={supabase} /> :
          <p className="text-muted-foreground">L’espace privé sera disponible après activation.</p>}
        <Link to="/console" className="inline-block text-sm underline">Explorer la console de démonstration</Link>
      </Panel>
    </main>
  );
}
