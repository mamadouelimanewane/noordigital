import { FormEvent, useState } from "react";
import { CheckCircle2, Coins, CreditCard, Send, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Surface";
import { FieldLabel, SelectField, TextField } from "@/components/ui/FormControls";
import { useNotify } from "@/components/ui/ToastProvider";
import { MobileMoneyTx } from "@/data/workspaceSeed";

export function AfricaHubView({
  transactions,
  onAddTransaction,
}: {
  transactions: MobileMoneyTx[];
  onAddTransaction: (tx: Omit<MobileMoneyTx, "id" | "time">) => void;
}) {
  const { notify } = useNotify();
  const [ussdPath, setUssdPath] = useState<string[]>([]);
  const [txType, setTxType] = useState<"Paiement Mobile Money" | "Envoi Airtime">(
    "Paiement Mobile Money"
  );
  const [provider, setProvider] = useState<"Wave" | "Orange Money" | "MTN MoMo" | "Moov">("Wave");
  const [recipient, setRecipient] = useState("+225 07 08 42 19 30");
  const [amount, setAmount] = useState("10 500 FCFA");

  const handleTxSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    onAddTransaction({
      type: txType,
      provider,
      recipient,
      amount,
      status: "Confirmé",
    });
    notify({
      title: `${txType} confirmé (${provider})`,
      description: `${amount} vers ${recipient}`,
    });
  };

  const currentScreen = ussdPath[ussdPath.length - 1] ?? "root";

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      {/* Interactive USSD Simulator */}
      <Panel className="p-5">
        <div className="border-b border-border pb-4">
          <span className="home-badge">● Exclusif marché africain</span>
          <h2 className="mt-2 text-lg font-black text-foreground">
            Passerelle USSD *380# (Sans connexion Internet)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Permettez à 100 % de vos clients en zone urbaine ou rurale d'interagir avec votre
            entreprise par USSD, même sans smartphone ni data.
          </p>
        </div>

        <div className="mx-auto mt-5 max-w-xs rounded-[2rem] border-4 border-home-navy bg-home-navy p-4 text-primary-foreground shadow-large">
          <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-primary-foreground/20" />
          <div className="min-h-[170px] rounded-xl bg-black/40 p-4 font-mono text-xs leading-relaxed">
            {currentScreen === "root" && (
              <>
                <p className="font-bold text-brand-bright">Noormarket USSD (*380#)</p>
                <p className="mt-2">1. Suivre une commande</p>
                <p>2. Payer par Mobile Money</p>
                <p>3. Demander un rappel conseiller</p>
                <p>4. Solde fidélité Airtime</p>
              </>
            )}
            {currentScreen === "1" && (
              <>
                <p className="font-bold text-brand-bright">Suivi commande #CMD-4821</p>
                <p className="mt-2">Statut : En cours de livraison (Abidjan Cocody).</p>
                <p className="mt-1">0. Retour</p>
              </>
            )}
            {currentScreen === "2" && (
              <>
                <p className="font-bold text-brand-bright">Paiement Wave / OM</p>
                <p className="mt-2">Montant dû : 17 000 FCFA</p>
                <p>Un push de confirmation vient d'être envoyé sur votre mobile.</p>
                <p className="mt-1">0. Retour</p>
              </>
            )}
            {currentScreen === "3" && (
              <>
                <p className="font-bold text-brand-bright">Rappel programmé</p>
                <p className="mt-2">Un agent à Abidjan vous rappelle sous 2 minutes.</p>
                <p className="mt-1">0. Retour</p>
              </>
            )}
            {currentScreen === "4" && (
              <>
                <p className="font-bold text-brand-bright">Programme Fidélité</p>
                <p className="mt-2">Crédit disponible : 1 500 FCFA Airtime.</p>
                <p className="mt-1">0. Retour</p>
              </>
            )}
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2">
            {["1", "2", "3", "4"].map((digit) => (
              <Button
                key={digit}
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setUssdPath([digit])}
              >
                {digit}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-2 w-full border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            onClick={() => setUssdPath([])}
          >
            <Smartphone className="h-4 w-4" /> Réinitialiser *380#
          </Button>
        </div>
      </Panel>

      {/* Mobile Money & Airtime Hub */}
      <div className="space-y-6">
        <Panel className="p-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <CreditCard className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-black text-foreground">
                Paiements Mobile Money & Distribution Airtime
              </h2>
              <p className="text-xs text-muted-foreground">
                Encaissez via Wave, Orange Money, MTN MoMo ou envoyez des bonus Airtime.
              </p>
            </div>
          </div>

          <form onSubmit={handleTxSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <FieldLabel>Type d'opération</FieldLabel>
              <SelectField
                value={txType}
                onValueChange={(v) =>
                  setTxType(v as "Paiement Mobile Money" | "Envoi Airtime")
                }
                options={[
                  { value: "Paiement Mobile Money", label: "Paiement Mobile Money" },
                  { value: "Envoi Airtime", label: "Envoi Airtime (Crédit)" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <FieldLabel>Opérateur / Wallet</FieldLabel>
              <SelectField
                value={provider}
                onValueChange={(v) =>
                  setProvider(v as "Wave" | "Orange Money" | "MTN MoMo" | "Moov")
                }
                options={[
                  { value: "Wave", label: "Wave" },
                  { value: "Orange Money", label: "Orange Money" },
                  { value: "MTN MoMo", label: "MTN MoMo" },
                  { value: "Moov", label: "Moov Money" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <FieldLabel>Numéro bénéficiaire</FieldLabel>
              <TextField
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <FieldLabel>Montant (FCFA)</FieldLabel>
              <TextField value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                {txType === "Envoi Airtime" ? (
                  <Coins className="h-4 w-4" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Exécuter {txType} ({provider})
              </Button>
            </div>
          </form>
        </Panel>

        <Panel className="p-5">
          <h3 className="text-sm font-black text-foreground">Journal des transactions en direct</h3>
          <div className="mt-3 space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-foreground">
                    {tx.type} • {tx.provider}
                  </p>
                  <p className="text-muted-foreground">
                    {tx.recipient} • {tx.time}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-black text-primary">{tx.amount}</p>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-bright">
                    <CheckCircle2 className="h-3 w-3" /> {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
