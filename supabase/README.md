# Activation de l’espace entreprise

1. Appliquer les migrations de `supabase/migrations` par ordre croissant dans le projet Supabase.
2. Activer la connexion par e-mail dans Supabase Auth. Conserver le modèle de lien de connexion et autoriser précisément `https://noormarket.vercel.app/espace` dans les URL de redirection. Pour les tests locaux, ajouter `http://localhost:5173/espace`. Configurer le SMTP avant d’inviter des utilisateurs externes.
3. Configurer `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans Vercel, puis redéployer. La première personne qui crée un espace reçoit le rôle administrateur. L’ajout d’agents et de superviseurs se fait pour le moment côté administration de la base.
4. Ouvrir `/espace`, demander un lien et créer une entreprise. Vérifier avec un deuxième compte que les commandes et les reçus restent isolés. La route publique `/console` est une démonstration.

## Commandes, livraison et caisse

- **Aujourd’hui** réunit les commandes à traiter. Un agent peut se les attribuer. Le vendeur peut créer un brouillon à la main ou reprendre un message WhatsApp.
- **Commandes** permet de créer un lien de suivi client valable 30 jours. Le renouveler invalide le précédent. Le client peut ajouter un repère, partager sa position, demander un changement et retrouver son code de remise. Pour remettre un colis, créer une fiche livreur valable 72 heures après avoir partagé la fiche client et marqué la commande prête. Le code apparaît sur la fiche client et la fiche livreur demande de le saisir. Une nouvelle fiche livreur réinitialise les tentatives et remplace l’ancienne.
- **Caisse** sépare Wave confirmé, espèces en caisse, transferts vérifiés manuellement et espèces en attente de remise. Un administrateur ou superviseur valide la remise des espèces, compare le montant saisi aux espèces enregistrées et peut enregistrer une clôture datée.
- Une demande de changement avant préparation peut être résolue en recomposant la commande depuis les variantes disponibles. Le système vérifie le total en base et conserve l’historique. Après un paiement enregistré, le remplacement automatique exige un total identique. Les compléments, remboursements et échanges après préparation suivent le traitement manuel de la boutique. Le catalogue utilise une disponibilité déclarée, sans réservation de quantités.

## Pilote Wave

Dans les variables serveur Vercel, renseigner `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NOORMARKET_PUBLIC_URL`, `WAVE_WORKSPACE_ID`, `WAVE_API_KEY` et `WAVE_WEBHOOK_SECRET`. Le portefeuille Wave Business configuré ne sert qu’à l’espace désigné par `WAVE_WORKSPACE_ID`.

Dans Wave Business, déclarer le webhook `https://noormarket.vercel.app/api/wave-webhook` avec un secret de signature et l’événement `checkout.session.completed`. Dans Noormarket, confirmer la commande, partager la fiche client, puis créer le lien Wave. Tester une transaction et vérifier la commande, le reçu Wave et la clôture. Une redirection vers le site ne constitue pas une confirmation de paiement.

Si une création expire ou si sa réponse est perdue, utiliser « Créer ou vérifier le paiement Wave ». L’application recherche la référence déjà envoyée à Wave avant de pouvoir créer un autre paiement. Si Wave ne retourne pas la session attendue, vérifier la référence dans le portail marchand avant toute intervention en base. Une session ambiguë reste bloquée pour éviter deux encaissements.

## Pilote WhatsApp et brouillons

Renseigner `WHATSAPP_WORKSPACE_ID`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_GRAPH_VERSION`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET` et `WHATSAPP_VERIFY_TOKEN` dans Vercel. Brancher le webhook `https://noormarket.vercel.app/api/whatsapp-webhook` sur le champ `messages` et le numéro du pilote. Les textes et les références des vocaux reçus alimentent l’espace choisi.

Pour l’analyse, renseigner `OPENAI_API_KEY`, `NOORMARKET_TRANSCRIPTION_MODEL` et `NOORMARKET_EXTRACTION_MODEL` (modèle compatible avec Chat Completions et la sortie JSON). Ajouter les variantes et prix du catalogue. Envoyer un texte puis des vocaux autorisés en français, en wolof et mixtes. Vérifier les citations, les variantes, les quantités et l’adresse avant de créer le brouillon. La qualité en wolof doit être mesurée sur les enregistrements du pilote. L’application télécharge le vocal au moment où le vendeur demande son analyse et ne le conserve pas dans la base.

Les clés serveur restent dans Vercel. Seule la clé publique Supabase est utilisée avec le préfixe `VITE_`.
