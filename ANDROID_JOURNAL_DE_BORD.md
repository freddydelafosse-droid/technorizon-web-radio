# Technorizon Android — Journal de bord

## Règles impératives
- Une action = une trace écrite datée et vérifiable.
- Consigner objectif, fichiers concernés, modifications, tests, résultats, incidents, retour arrière et prochaine étape.
- Distinguer **prévu**, **réalisé**, **testé** et **déployé**.
- Ne jamais modifier la branche de production `main` ni la diffusion radio sans validation explicite.
- Ne pas stocker de secrets, mots de passe ou jetons dans ce journal.
- Les commits Git constituent la référence technique durable ; la mémoire conversationnelle seule ne suffit pas.

## Cahier des charges validé — 2026-10-10
- Application Android radio native/hybride réelle, et non simple enveloppe du site.
- Écoute facultative, sans démarrage automatique.
- Lecture audio en arrière-plan et sur écran verrouillé.
- Skins personnalisables mémorisés.
- Infos, météo, Technoroscope, sports, Jaya, programmes, Game Zone, dédicaces et contact.
- Multilingue, distribution internationale dans les pays éligibles, gratuite pour les auditeurs.
- Notifications uniquement avec consentement.
- Architecture préparée pour une future version iOS.
- Ne pas perturber Technorizon.fr, AzuraCast ou Jaya.
- Budget cible : 25 USD d'inscription Google Play, sous réserve d'autres frais et droits de diffusion.
- Publication uniquement après tests Android réels et vérification des droits territoriaux.

## Interventions
### 2026-10-10 — Démarrage du suivi
- **Prévu :** identifier l'architecture existante et préparer un projet Android isolé.
- **Réalisé :** accès au dépôt `freddydelafosse-droid/technorizon-web-radio` confirmé ; branche `android-app-planning` créée à partir de `main`.
- **Constat :** `package.json` et `README.md` introuvables à la racine de la branche par défaut lors des premières vérifications ; architecture non encore identifiée.
- **Tests :** création de branche réussie ; aucun test Android effectué.
- **Production :** aucune modification ni déploiement.
- **Retour arrière :** supprimer la branche de planification si nécessaire ; `main` inchangée.
- **Prochaine étape :** inspecter l'arborescence réelle du dépôt avant tout développement.

### 2026-10-10 — Positionnement produit confirmé
- **Décision utilisateur :** l'application Android Technorizon doit être **haut de gamme / premium** dans son design, son ergonomie, ses animations, sa fluidité, sa stabilité et sa finition.
- **Interprétation :** premium décrit la qualité de l'expérience, sans remettre en cause la gratuité pour les auditeurs.
- **Statut :** exigence produit validée et consignée ; aucune modification de l'application ni de la production.
- **Prochaine étape :** décliner ce niveau d'exigence en critères de conception et de recette vérifiables.

### 2026-10-10 — Engagement et fonctionnalités différenciantes
- **Décision utilisateur :** prévoir des options originales, attractives et donnant envie de revenir régulièrement dans l'application Android Technorizon.
- **Orientation :** engagement positif et volontaire, sans lecture automatique ni notifications envahissantes.
- **Pistes à étudier (non validées individuellement) :** découverte musicale et historique d'écoute, favoris, alertes d'émissions choisies, animations de skins, interactions Jaya, défis Game Zone et personnalisation.
- **Statut :** orientation validée ; fonctionnalités spécifiques à arbitrer ultérieurement. Aucune modification de production.

### 2026-12-04 — Version interne Android 0.1.0
- **Objectif :** passer du cahier des charges à une application Android testable, sans toucher à la diffusion ni à la branche de production.
- **Constat :** la branche `android-app-planning` contenait le journal, mais aucun projet Gradle Android. Le direct public est bien servi en HTTPS et répond en MP3, stéréo, 44,1 kHz.
- **Réalisé :** projet dans `android/`, lecteur natif Media3, aucune lecture automatique, commandes média Android, quatre styles de lecteur mémorisés, interface en dix langues et sept rubriques Technorizon intégrées. Les rubriques utilisent les pages existantes ; elles ne sont pas encore des écrans natifs. Ajout du wrapper Gradle et d’une compilation de contrôle limitée à la branche Android, sans étape de publication.
- **Tests de cette étape :** MP3 reçu et décodé sur deux secondes ; les sept URL publiques répondent en HTTP 200 ; fichiers de ressources vérifiés. Compilation Android et contrôle lint à confirmer séparément ; l’écran verrouillé, les interruptions réseau et les commandes média restent à vérifier sur appareil.
- **Production :** aucun changement du site, d’AzuraCast ou de Jaya ; aucun frais, aucune mise en ligne Google Play.
- **Retour arrière :** annuler ce commit sur la branche Android uniquement. Aucune opération sur `main` n’est nécessaire.
- **Suite :** valider la compilation, fournir l’APK de test, puis faire ensemble la recette décrite dans `android/README.md`.

### 2026-12-04 — Installation du SDK en validation GitHub
- **Incident :** la première exécution GitHub s’est arrêtée avant compilation : le runner ne fournissait pas la commande `sdkmanager`.
- **Correction :** le workflow installe les outils Google à partir d’une archive dont la somme SHA-256 est vérifiée, puis les composants SDK nécessaires. Le déclenchement reste limité à la branche Android ; aucune étape de déploiement.

### 2026-12-04 — Compatibilité Android 8 et APK d’essai
- **Test :** le deuxième contrôle a installé le SDK et assemblé l’APK. Le lint a signalé un attribut de navigation introduit après Android 8.0.
- **Correction :** suppression de cet attribut redondant pour conserver Android 8.0 comme minimum ; aucune règle lint désactivée.
- **Livraison :** préparation d’un transfert chiffré temporaire, sans distribuer d’APK en clair sur GitHub ni publier sur Google Play.
- **Finition visuelle :** boîtier sombre avec reflets cyan/magenta, façade Original façon hi-fi et animation décorative de signal seulement en lecture, arrêtée hors écran et respectant les préférences d’animation Android.
- **Contrôle Media3 :** l’analyse a également demandé l’opt-in explicite pour l’écran qui se connecte au service audio Media3. Ajout de l’annotation à cet écran ; aucun contrôle lint désactivé.
- **Infrastructure :** après correction Media3, Maven Central a renvoyé HTTP 429 au runner avant la compilation. La validation GitHub utilise son miroir Maven Central hébergé par Google, avec mise en cache des dépendances. Les builds ordinaires gardent Maven Central.

### 2026-12-04 — APK 0.1.0 construit et vérifié
- **Testé :** [validation GitHub réussie](https://github.com/freddydelafosse-droid/technorizon-web-radio/actions/runs/47318620482) à la révision `0d1c64a` : assemblage debug, lint et signature Android. L’APK récupéré a été revérifié (signature v2) et placé dans un ZIP contenant le guide et sa somme SHA-256.
- **Production :** branche Android uniquement. Aucun APK en clair sur GitHub, aucun déploiement Google Play. Retrait de l’étape de transfert chiffré et de son certificat temporaire après récupération ; la validation standard reste active.
- **Reste à valider sur téléphone :** continuité après verrouillage, Pause/Lecture depuis l’écran verrouillé, reprise réseau, styles mémorisés et navigation dans les rubriques.

### 2026-12-04 — Onglet Programmes Android
- **Réalisé :** onglets **Direct** et **Programmes**. La grille affiche sept dates glissantes, les créneaux habituels en heure de Paris et le direct 24 h/24. Pas de nouveau réseau ni de modification d’AzuraCast. La grille est embarquée dans `android/app/src/main/assets/programmes.txt` et doit être mise à jour si les créneaux annoncés changent.
- **Sources :** échanges validés sur Back In Time, le Club, Anthologie, Furax et Back In Time Mix. Le 4 décembre, le [programme public AzuraCast](https://radio.technorizon.fr/api/station/technorizon/schedule) montrait Back In Time 2020’s, Club, Anthologie et Furax sur sa fenêtre disponible, avec des départs techniques deux minutes avant les heures annoncées. L’app retient les heures annoncées, pas l’heure technique.
- **À confirmer :** pas de date effective vérifiée pour Mixx DJ’s, ni pour le lancement de Funky Sunday ; ils ne sont pas annoncés dans cette grille. Horizon Normandie 100.9 est distinct de la programmation de la webradio.
- **Recette :** tests de la semaine glissante, de la fin à minuit, du changement d’heure et du rejet des chevauchements. Sur téléphone, vérifier également que passer du Direct aux Programmes ne coupe pas la lecture.
- **Production :** branche Android uniquement ; aucun changement du site, de l’antenne ou de Google Play.
- **Vérifié :** les quatre tests du moteur de programme passent. [Validation Android GitHub réussie](https://github.com/freddydelafosse-droid/technorizon-web-radio/actions/runs/47320685284) : compilation debug, lint, tests unitaires et signature. L’aperçu est envoyé ; la navigation pendant l’écoute reste à essayer sur téléphone.

### 2026-12-04 — Kit d’essai Android 0.1.1
- **Objectif :** fournir une seule installation pour la recette commune, avec l’onglet Programmes. Cette version remplace le kit d’essai 0.1.0 ; aucun déploiement.
- **Réalisé :** versionName 0.1.1, versionCode 2. Compilation et transfert chiffré temporaires limités à la branche Android ; l’APK en clair est destiné à la remise privée.
- **Vérifié :** [validation GitHub 0.1.1 réussie](https://github.com/freddydelafosse-droid/technorizon-web-radio/actions/runs/47321294255) : construction, lint, tests des programmes et signature. Vérification du package, de la version, de la présence de l’écran Programmes et de la grille dans l’APK. Le ZIP privé 0.1.1 est prêt pour les essais sur Android 8 ou plus ; retrait du certificat et de l’étape de transfert temporaire.
