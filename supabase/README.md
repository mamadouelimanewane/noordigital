# Activation de l’espace entreprise

1. Dans le projet Supabase, exécuter les migrations de `supabase/migrations` par ordre croissant.
2. Activer la connexion par e-mail dans Supabase Auth. Conserver le modèle de lien de connexion et autoriser précisément `https://noormarket.vercel.app/espace` dans les URL de redirection. Pour les tests locaux, ajouter aussi `http://localhost:5173/espace`. Configurer le SMTP du projet avant d’inviter des utilisateurs externes.
3. Reprendre les variables de `.env.example` dans `.env.local` et dans Vercel pour la production. Utiliser la clé publique du projet Supabase. Redéployer après avoir ajouté les variables.
4. Ouvrir `/espace`, demander un lien et créer une entreprise. Répéter avec un deuxième compte et vérifier que chaque compte voit uniquement ses entreprises.

L’auteur d’un espace reçoit le rôle administrateur. Les invitations, l’administration des membres, les connecteurs de messagerie et de paiement seront raccordés dans les phases suivantes. La console publique `/console` reste une démonstration avec des données fictives.

## Commandes

Dans un espace, ouvrir « Voir les commandes ». Le vendeur peut créer et confirmer un brouillon, compléter l’adresse, ouvrir le récapitulatif dans WhatsApp et suivre la préparation et la livraison. Les encaissements saisis par l’équipe sont distincts du statut de livraison. Un paiement manuel nécessite une référence et le système bloque un montant supérieur au solde.

Le bouton WhatsApp ouvre un message prérempli que le vendeur envoie lui-même. Les reçus représentent des encaissements saisis par l’équipe. Cette version ne reçoit pas encore les vocaux WhatsApp ni les confirmations Wave.