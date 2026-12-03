import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

const CONSENT_KEY = "tooani_cookie_consent";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CONSENT_KEY);
    if (!saved) {
      setOpen(true);
    }
    const onReopen = () => setOpen(true);
    window.addEventListener("tooani-open-consent", onReopen);
    return () => window.removeEventListener("tooani-open-consent", onReopen);
  }, []);

  const handleChoice = (status: "granted" | "denied") => {
    localStorage.setItem(CONSENT_KEY, status);
    window.dispatchEvent(new CustomEvent("tooani-consent-change", { detail: status }));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Préférences cookies"
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-5 shadow-large sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-muted-foreground">
            Nous utilisons des cookies de mesure d'audience et de mesure publicitaire (Google, Meta)
            pour comprendre l'usage du site et l'efficacité de nos annonces. Ils ne sont déposés
            qu'avec votre accord, que vous pouvez retirer à tout moment.{" "}
            <Link to="/confidentialite" className="underline hover:text-foreground">
              En savoir plus
            </Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => handleChoice("denied")}
            >
              Refuser
            </Button>
            <Button
              type="button"
              className="rounded-full"
              onClick={() => handleChoice("granted")}
            >
              Tout accepter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
