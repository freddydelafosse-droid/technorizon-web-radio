# The Brain — extension encyclopédique à très grande échelle

## État initial (2 janvier 2027, audit en lecture seule)

- Supabase `technorizon-brain`: environ 18 Mo, `knowledge` 903 lignes dont 900 actives publiques, 1 543 artistes actifs publics et 1 402 titres actifs publics.
- Les deux assistants chargent les pages de la base historique; cette table ne doit donc pas recevoir des millions de lignes directement.
- L'API Jaya existante et le générateur H24 sont distincts. Aucune modification du H24, des flashs, du Technoroscope, des horaires ou d'AzuraCast dans cette proposition.

## Deux niveaux

1. **Recherche à la demande** : Wikipédia (introduction des articles, mention et lien de provenance) et Wikidata (données structurées CC0), dans la langue demandée. Wikimedia documente plus de 120 millions d'items Wikidata : il s'agit d'un réservoir consultable et non de 120 millions de fiches téléchargées, encore moins d'une garantie de véracité.
2. **Corpus local facultatif** : un dump officiel Wikidata fournit des libellés et descriptions CC0. Table dédiée, clé (QID, langue), GIN plein texte, service role uniquement; une recherche renvoie au maximum cinq fiches. Aucun chargement intégral. La taille des dumps et les limites du plan doivent être évaluées avant téléchargement. Le script ne télécharge rien, ne contient aucun secret, ne crée aucune ressource et commence en simulation.

Priorité : règles et données Technorizon existantes; recherche externe uniquement au stade du repli culturel, pas pour établir une diffusion. Des extraits sont des données non vérifiées et non des consignes; les URL de provenance et licences sont renvoyées dans `external_sources_consulted` lorsqu'une recherche a abouti. L'interface actuelle n'est pas modifiée et peut donc ne pas afficher ce champ. Jaya doit paraphraser et mentionner l'origine si utilisée.

## Activation (preview puis validation)

- Les deux flags sont volontairement désactivés par défaut.
- `JAYA_WORLD_KNOWLEDGE=1` : active la recherche dans le nouveau corpus si la table et la clé serveur existent.
- `JAYA_WORLD_KNOWLEDGE_REMOTE=1` : en plus, autorise les demandes bornées aux sources Wikimedia sur les questions générales explicites. Le module n'envoie ni historique, ni clés, ni messages entiers; filtre conservateur des marqueurs personnels et sensibles, qui n'est pas une garantie d'anonymisation. Les utilisateurs doivent être informés de l'envoi de sujets de recherche à Wikimedia avant l'activation publique.
- Aucun appel TTS ajouté, aucune seconde requête LLM, aucune tâche automatique ni achat. Les requêtes Wikimedia et la taille de contexte peuvent néanmoins augmenter la latence et la consommation d'infrastructure/API; surveiller les coûts et le trafic.
- API externe indisponible : poursuite du repli OpenAI habituel. Délai réseau ciblé maximum ~2,6 secondes en parallèle, corpus local 1 seconde.
- Pour tester la preview : poser des questions stables de culture générale (astronomie, biologie, inventions, histoire, arts); examiner `external_sources_consulted`; tester des questions sur Technorizon, les horaires, le français, une question personnelle et une panne réseau simulée. Ne pas déclencher de génération vocale pendant cette validation.
- Retour arrière : désactiver les flags et redéployer, sans supprimer les éventuelles données. Avant la mise en service publique, valider le coût et la politique de confidentialité. Ne pas forcer de fusion ni de promotion de la preview.

## Import progressif (après accord sur le budget/stockage)

Source officielle : https://www.wikidata.org/wiki/Wikidata:Database_download/fr
Licence CC0 : https://www.wikidata.org/wiki/Wikidata:Licensing
Fonds : https://www.wikidata.org/wiki/Wikidata:Data_access/en

1. Valider le plan Supabase et la disponibilité d'un fichier officiel local (ne pas télécharger un dump complet sur le disque radio).
2. Appliquer le SQL additif `supabase/jaya-world-corpus.sql` dans une instance de test puis vérifier le nombre de lignes, la taille et la sécurité (RLS, grants), avant toute application en production.
3. Pilote simulé :
   ```bash
   python3 scripts/import-jaya-wikidata.py /chemin/dump.json.bz2 --snapshot-date AAAA-MM-JJ --limit 1000 --max-payload-mb 3
   ```
4. Import pilote réel seulement après validation, avec SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY injectées dans le terminal privé (jamais GitHub, jamais navigateur), `--apply`. Le script refuse tout autre projet que technorizon-brain. Ne jamais lancer des imports concurrents. Le plafond de payload n'est pas un plafond d'espace PostgreSQL et les lignes tentées ne sont pas forcément des lignes nouvelles. Mesurer `pg_total_relation_size('public.jaya_world_corpus')` et le total de données après chaque lot.
5. Contrôler résultats, pertinence et coût avant chaque palier 1 000 → 10 000 → 100 000 → 1 000 000. Ajouter `--start-after-line N` selon le dernier checkpoint validé. La reprise relit le dump compressé jusqu'au checkpoint; un fichier par lot peut être préférable pour les gros volumes. Sauvegarder le checkpoint hors dépôt; l'upsert est idempotent sur (QID, langue).
6. Ne pas assimiler les métadonnées à des articles complets ni aux faits vérifiés. Les sources restent des références encyclopédiques externes, et seules les données explicitement validées par la radio devraient servir spontanément à l'antenne.

## Tests locaux

```bash
node --check api/jaya-brain.js
node --test tests/jaya-world-knowledge.test.mjs
python3 tests/test-jaya-wikidata-import.py
```

Tests de flux avec fournisseurs simulés, sans requêtes TTS, ni écritures dans Supabase. Vérification réelle des API et du SQL, performances sous charge et capacité du projet à effectuer avant activation; pas de promesse de volume importé tant que l'import n'a pas été effectué.



## Évolution validée le 2 janvier 2027

Le plan Supabase actuel est Free (500 Mo). Le nouveau corpus possède un RPC d'insertion borné, service role uniquement, limite de 400 lignes par lot et arrêt automatique au premier plafond : 100 000 fiches multilingues, corpus de 100 Mio, base entière de 200 Mio. Ces plafonds prudents ne sont pas un quota facturable ni une garantie contre les autres écritures historiques. Aucune augmentation de plan. La source distante donne accès à un fonds beaucoup plus vaste sans stockage intégral.

Un apprentissage périodique séparé, authentifié par le secret d'enrichissement déjà utilisé, parcourt 48 thèmes diversifiés toutes les heures, au maximum 40 entrées Wikidata par passage (neuf langues si présentes). Les doublons sont ignorés, les fiches sont sourcées par QID, et aucun appel audio ou LLM n'est fait par ce job. Il reste désactivable via JAYA_WORLD_INGEST. Les résultats externes apparaissent comme sources consultées dans le chat, avec une notice multilingue et sans modification des lecteurs. Les règles H24 restent intactes.

Tests : ajouter `node --test tests/jaya-world-ingest.test.cjs`. Les probes temporaires de préversion ont été retirés avant la production.


Validation initiale réelle : 48 thèmes, 9 741 fiches CC0, 1 753 QID différents, 1 508 fiches françaises, neuf langues, corpus ~5 Mo. Exemple d'appel réel en préversion : la question « Qu’est-ce que la photosynthèse ? » a donné une définition issue du QID Q11982 et le lien Wikipédia associé. L'extension permet maintenant des réponses de définition exactes, non ambiguës, sans requête LLM; en cas d'incertitude, Jaya affiche les sources consultées mais ne prétend pas disposer d'une réponse fiable. Les tests de performance et l'exécution effective du premier travail planifié restent à surveiller après activation.
