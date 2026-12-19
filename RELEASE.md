# Mise en ligne d’Ivry

Le site et le dépôt peuvent être publics. Le projet de secours du 19 décembre, les plans techniques, le quartier, les modèles et les tarifs catalogue restent téléchargeables même après le retrait d’une publication. Vérifier les droits de diffusion et les données de localisation avant de publier. Les prix saisis et les achats personnels restent dans les brouillons privés. Utiliser un profil de navigateur personnel pour administrer le site. Les copies IndexedDB et les exports JSON restent accessibles sur l’appareil après déconnexion.

## 1. Sécuriser Supabase avant le site

1. Exporter le projet actuel en JSON. Dans Supabase, choisir un projet Free européen dédié, avec la Data API activée. Si une ancienne instance est toujours accessible, fermer son accès anonyme aussi. Changer les variables GitHub ne révoque aucun droit sur l’ancienne base.
2. Dans **Authentication → Sign In / Providers**, désactiver les inscriptions et connexions anonymes. Garder Email. Dans **Users**, créer le compte administrateur avec une adresse vérifiée et un mot de passe aléatoire conservé dans un gestionnaire. Copier son UUID dans le tableau de bord uniquement.
3. Dans **SQL Editor**, exécuter [schema.sql](supabase/schema.sql), puis [verify.sql](supabase/verify.sql) séparément. La migration retire l’ancienne fonction publique d’écriture et les droits de lecture sur la table historique. Conserver uniquement les schémas publics prévus dans la Data API. Ne jamais exposer app_private. Les fichiers tests/auth-stub.sql et supabase/integration.sql sont réservés au serveur jetable de CI.
4. Dans SQL Editor, remplacer le texte entre apostrophes par l’UUID du compte, puis exécuter cette instruction.

```sql
insert into app_private.admins(user_id) values ('UUID_DU_COMPTE') on conflict do nothing;
```

Vérifier que `select count(*) from app_private.admins` renvoie 1. Pour révoquer cet accès, supprimer la ligne correspondante et révoquer les sessions dans Auth. Chaque opération contrôle l’identité côté serveur.

5. Dans **Authentication → URL Configuration**, mettre comme Site URL et URL de redirection exacte `https://drmuller.github.io/architecture-plan-canut/` si c’est bien l’adresse finale. Conserver la barre finale. Éviter les jokers. Pour isoler les sessions des autres sites du même compte GitHub Pages, préférer une origine dédiée. Conserver le modèle Magic Link Supabase avec son lien de confirmation par défaut. Le service e-mail intégré limite les envois et peut exiger une adresse membre de l’équipe Supabase.

## 2. Déploiement

- GitHub → Settings → Environments → github-pages → Environment variables. Créer **SUPABASE_URL** et **SUPABASE_PUBLISHABLE_KEY** avec les valeurs publiques du projet (clé sb_publishable_ uniquement). Elles sont visibles dans le navigateur. Ne saisir aucun mot de passe, clé secrète, service_role ou jeton personnel dans le dépôt ou le chat.
- GitHub → Settings → Pages → Source → GitHub Actions. Activer HTTPS et limiter les déploiements à main. Le workflow Pages teste le schéma sur PostgreSQL jetable, vérifie la lecture distante des métadonnées et publie uniquement la page, les modèles et la licence. Il ne migre jamais la base distante. Lancer **Actions → Ivry Pages → Run workflow** sur main ou pousser sur main.
- Pour tester localement avec les mêmes variables publiques, utiliser `npm run supabase:configure`, `npm run supabase:check`, `npm test`, `npm run build`, puis servir la racine en HTTP sur localhost. Ajouter uniquement cette URL exacte aux redirections de test. La révision 0 indique qu’aucun défaut n’est publié.

## 3. Première publication

Ouvrir **Connexion** (icône clé sur mobile). Utiliser l’adresse e-mail et le mot de passe administrateur ou demander un lien et l’ouvrir dans le même profil de navigateur. Créer « Appartement initial » via **Nouvelle disposition** pour reprendre le projet du 19 décembre. Pour conserver plutôt le brouillon local, choisir **Dupliquer la vue actuelle** avant tout changement. **Publier**, puis **Définir par défaut**. Vérifier en navigation privée que la bonne disposition s’ouvre et que le panneau Meubler est absent.

Importer les dispositions nommées depuis chaque navigateur et adresse de site utilisés auparavant via **Importer mes anciennes sauvegardes**. Ces anciennes dispositions ne contiennent que le mobilier et la table. Les finitions initiales complètent ces données. Les noms existants sont ignorés. Sur la base migrée, copier séparément l’ancien projet partagé. Pour transférer un JSON complet sans modifier une disposition existante, créer une nouvelle disposition avant l’import.

## 4. Exploitation

Une disposition cloud ouverte s’enregistre après trois secondes d’inactivité. Le brouillon local seul nécessite un premier enregistrement explicite. L’historique garde les 30 dernières révisions. Une restauration crée une révision privée. Republier pour changer la version visible. En cas de conflit, dupliquer le brouillon avant de rouvrir la version distante. Une copie de secours locale ne remplace pas un export régulier. Conserver les JSON hors du dépôt.

Les textures sont dédupliquées dans PostgreSQL pour les versions privées et intégrées aux publications. Les images déjà publiées peuvent être conservées par les visiteurs. Les textures privées orphelines restent en base. Surveiller les quotas gratuits de stockage et de transfert. En cas de pause Supabase, le projet embarqué reste consultable. En cas de problème de déploiement, corriger ou redéployer une version compatible avec les droits privés, sans rétablir les anciennes permissions anonymes.
