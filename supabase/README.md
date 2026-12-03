# Activation de l’espace entreprise

1. Dans le projet Supabase, exécuter la migration `supabase/migrations/202612030001_workspaces.sql`.
2. Activer la connexion par e-mail dans Supabase Auth. Conserver le modèle de lien de connexion et autoriser précisément `https://noormarket.vercel.app/espace` dans les URL de redirection. Pour les tests locaux, ajouter aussi `http://localhost:5173/espace`. Configurer le SMTP du projet avant d’inviter des utilisateurs externes.
3. Reprendre les variables de `.env.example` dans `.env.local` et dans Vercel pour la production. Utiliser la clé publique du projet Supabase. Redéployer après avoir ajouté les variables.
4. Ouvrir `/espace`, demander un lien et créer une entreprise. Répéter avec un deuxième compte et vérifier que chaque compte voit uniquement ses entreprises.

L’auteur d’un espace reçoit le rôle administrateur. Les invitations, l’administration des membres, les conversations et les paiements seront raccordés dans les phases suivantes. La console publique `/console` reste une démonstration avec des données fictives.
