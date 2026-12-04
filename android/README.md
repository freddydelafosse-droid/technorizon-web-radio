# Technorizon.fr Android

Première version interne native, gratuite pour l’auditeur. Ce projet Android est indépendant du site. Il lit le flux public de Technorizon en HTTPS et ne modifie aucun réglage d’AzuraCast, du site ou de Jaya.

## Version d’essai 0.1.1

- Accueil natif : lancement du direct uniquement sur demande, pause, reprise et indication de connexion/erreur.
- [Media3](https://developer.android.com/media/media3/session/background-playback) sépare le lecteur de l’écran pour fournir les commandes Android et poursuivre l’écoute en arrière-plan.
- Onglet **Programmes** : sept dates glissantes, créneaux annoncés en heure de Paris. La grille est regroupée dans `app/src/main/assets/programmes.txt` ; elle ne se synchronise pas avec AzuraCast.
- Styles Original, Cassette, Vinyle et Hi-fi : choix mémorisé sur le téléphone. Si le direct fournit un titre, le lecteur peut l’afficher.
- Infos, Météo, Technoroscope, Sports, Game Zone, Dédicaces et Contact consultables dans l’application sans démarrer le direct. Ces rubriques réutilisent leurs pages existantes ; ce ne sont pas encore des écrans natifs. La navigation reste dans les rubriques prévues, sans second lecteur web.
- Interface native en français, anglais, espagnol, allemand, italien, néerlandais, polonais, portugais, japonais et russe. Elle suit la langue du téléphone ou le réglage de langue par application sur Android 13 et ultérieur ; le contenu des rubriques reste géré par le site. L’intégration dédiée de Jaya et les notifications opt-in restent hors de cette version.

## Construire

Ouvrir le dossier `android` dans Android Studio, ou utiliser un JDK 17+ avec le SDK Android API 36 :

```sh
cd android
./gradlew :app:assembleDebug :app:lintDebug :app:testDebugUnitTest
```

- Android 8 (API 26) et plus ; cible API 36.
- APK de développement : `app/build/outputs/apk/debug/app-debug.apk`. Pas de signature de publication, ni de mise en ligne.
- Android Studio ou `adb install -r app/build/outputs/apk/debug/app-debug.apk` permet une installation de test sur un Android autorisé. L’APK ne s’installe pas sur iPhone.

La branche Android dispose aussi d’une compilation de validation GitHub, sans publication.

## Recette sur téléphone

1. Installer et ouvrir. Le direct ne démarre pas tout seul. Ouvrir les rubriques avant d’écouter, vérifier retour et lisibilité.
2. Appuyer sur « Écouter le direct » en Wi-Fi. Le son doit démarrer et la notification média apparaître.
3. Revenir à l’accueil Android, ouvrir une rubrique, puis verrouiller l’écran plusieurs minutes. Consulter aussi l’onglet Programmes pendant la lecture. À chaque étape, le son doit continuer. Vérifier Pause et Lecture depuis l’écran verrouillé et depuis l’application.
4. Couper réseau puis le rétablir. Vérifier l’état d’erreur et le bouton « Réessayer ». Tester ensuite en données mobiles et le retour après un appel ou un débranchement d’écouteurs.
5. Choisir le Vinyle, fermer et rouvrir : le style est conservé. Vérifier également l’affichage en grand texte, la rotation de l’écran et deux langues de l’interface.
6. Tester au moins un appareil récent et un modèle plus ancien avant toute diffusion. Noter le modèle, la version Android, le réseau et tout écart observé dans le journal.

Avant Google Play : valider la recette, relire les traductions sur appareil et vérifier les droits territoriaux, les exigences Google Play du moment et la signature. Aucun frais engagé pour ce prototype.
