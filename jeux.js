(() => {
  'use strict';

  const STORAGE_KEY = 'technorizon-games-v1';
  const ROUNDS = 5;

  const REGION_LANGUAGES = { fr:'fr', be:'fr', ch:'fr', gb:'en', us:'en', ca:'fr', de:'de', es:'es', it:'it', pt:'pt', nl:'nl', pl:'pl', jp:'ja' };
  const REGION_LOCALES = { fr:'fr-FR', be:'fr-BE', ch:'fr-CH', gb:'en-GB', us:'en-US', ca:'fr-CA', de:'de-DE', es:'es-ES', it:'it-IT', pt:'pt-PT', nl:'nl-NL', pl:'pl-PL', jp:'ja-JP' };
  const SUPPORTED_REGIONS = Object.keys(REGION_LANGUAGES);
  const savedLanguage = localStorage.getItem('technorizon-games-lang');
  let region = savedLanguage === 'en' ? 'gb' : savedLanguage;
  if (!SUPPORTED_REGIONS.includes(region)) region = 'fr';
  let lang = REGION_LANGUAGES[region];
  const languageSelect = document.getElementById('game-language-select');
  if (languageSelect) {
    languageSelect.value = region;
    ['click','touchstart','pointerdown'].forEach(type => languageSelect.addEventListener(type, event => event.stopPropagation(), {passive:true}));
    languageSelect.addEventListener('change', event => {
      event.stopPropagation();
      const next = SUPPORTED_REGIONS.includes(event.target.value) ? event.target.value : 'fr';
      localStorage.setItem('technorizon-games-lang', next);
      region = next;
      lang = REGION_LANGUAGES[region];
      applyLanguage();
    });
  }
  const I18N = {
    fr: {
      title: 'Jeux Technorizon — Blind Test, Hit ou Intox et TechnoQuiz',
      description: 'Jouez au Blind Test, à Hit ou Intox et au TechnoQuiz de Technorizon.fr.',
      home: "← Retour à la Game Zone", info: 'ⓘ Infos', heroTitle: 'Choisis ton jeu.<br><span>Défie tes amis</span>',
      heroText: 'La musique sans frontières',
      profileEyebrow: 'PROFIL JOUEUR', profileTitle: 'Ton pseudo', nickname: 'Entre ton pseudo', save: 'Enregistrer',
      points: 'points', streak: 'jours de série', games: 'parties',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit ou Intox ?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Blind Test Technorizon', blindLead: 'Écoute l’extrait, retrouve le titre.',
      blindIntro: 'Prêt ? Choisis ta partie.',
      express: '<span>⚡</span><strong>Partie express</strong><small>5 extraits · partie rapide</small>',
      party: '<span>🎉</span><strong>Soirée entre amis</strong><small>25 extraits · chacun son tour !</small>',
      trueFalse: 'VRAI OU FAUX', intoxLead: 'Vrai hit ou belle intox ? À toi de trancher.',
      intoxIntro: '5 affirmations. Prêt ?', intoxStart: 'Jouer à Hit ou Intox',
      electro: 'CULTURE ÉLECTRO', quizLead: 'Cinq questions de culture électro.',
      quizIntro: '5 questions. Prêt ?', quizStart: 'Lancer le TechnoQuiz',
      topPlayers: 'TOP JOUEURS', rankingTitle: 'Classements en ligne',
      rankingNote: '',
      footer: '© 2026 Technorizon.fr · La musique sans frontières',
      emptyRanking: 'À toi d’ouvrir le classement !', pt: 'pt', pts: 'pts',
      finished: 'Partie terminée !', added: 'Tes points sont ajoutés au profil {name}.', replay: 'Rejouer',
      preparing: 'Préparation de l’extrait…', clip: 'EXTRAIT {number}', whatTitle: 'Quel est ce titre ?',
      listen: '▶ Écouter l’extrait', pause: '❚❚ Mettre en pause', listenAgain: '▶ Réécouter l’extrait',
      audioError: 'Impossible de lire cet extrait. Appuie sur Suivant.',
      unavailable: 'Extrait momentanément indisponible', replaced: 'Ce morceau sera remplacé automatiquement.',
      tryAnother: 'Essayer un autre extrait', correctTrack: 'Bonne réponse ! {artist} — {title}', wasTrack: 'C’était {artist} — {title}',
      statement: 'AFFIRMATION {number}', hitTrue: '🎯 HIT — C’est vrai', intoxFalse: '🚨 INTOX — C’est faux',
      wellDone: 'Bien vu !', missed: 'Raté !', exact: 'Exact : {artist} interprète « {title} ».',
      falseDetail: 'Intox : « {title} » est interprété par {artist}.',
      trackBy: '« {title} » est interprété par {artist}.', whoPerforms: 'Qui interprète « {title} » ?',
      whichTitle: 'Quel titre est interprété par {artist} ?', question: 'QUESTION {number}',
      goodAnswer: 'Bonne réponse !', rightAnswer: 'La bonne réponse était : {answer}', next: 'Question suivante →',
      blindPartyName: 'Blind Test Soirée', intoxGameName: 'Hit ou Intox', playNow: '▶ Jouer maintenant', shareScore: '↗ Partager mon score', listenRadio: '🎧 Écouter Technorizon', recap: 'Récapitulatif de ta partie', saveScore: 'Enregistrer mon score', yourNickname: 'Ton pseudo pour le classement', scoreShareText: 'J’ai marqué {score} pts à {game} sur la Game Zone Technorizon ! À toi de faire mieux :', streakCombo: 'Série de {count} bonnes réponses', questionOf: 'Question {current} / {total}'
    },
    en: {
      title: 'Technorizon Games — Blind Test, Hit or Myth and TechnoQuiz',
      description: 'Play Technorizon.fr’s Blind Test, Hit or Myth and TechnoQuiz.',
      home: '← Back to Game Zone', info: 'ⓘ Info', heroTitle: 'Choose your game.<br><span>Challenge your friends</span>',
      heroText: 'Music without borders',
      profileEyebrow: 'PLAYER PROFILE', profileTitle: 'Your nickname', nickname: 'Enter your nickname', save: 'Save',
      points: 'points', streak: 'day streak', games: 'games',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit or Myth?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Technorizon Blind Test', blindLead: 'Listen to the clip, name the track.',
      blindIntro: 'Ready? Pick your game.',
      express: '<span>⚡</span><strong>Quick game</strong><small>5 clips · fast round</small>',
      party: '<span>🎉</span><strong>Friends’ night</strong><small>25 clips · take turns!</small>',
      trueFalse: 'TRUE OR FALSE', intoxLead: 'Real hit or clever myth? You decide.',
      intoxIntro: '5 statements. Ready?', intoxStart: 'Play Hit or Myth',
      electro: 'ELECTRONIC MUSIC', quizLead: 'Five electro culture questions.',
      quizIntro: '5 questions. Ready?', quizStart: 'Start TechnoQuiz',
      topPlayers: 'TOP PLAYERS', rankingTitle: 'Leaderboard on this device',
      rankingNote: 'The online global leaderboard will arrive after this first version is approved.',
      footer: '© 2026 Technorizon.fr · Music without borders',
      emptyRanking: 'Be the first on the leaderboard!', pt: 'pt', pts: 'pts',
      finished: 'Game over!', added: 'Your points have been added to {name}’s profile.', replay: 'Play again',
      preparing: 'Preparing the clip…', clip: 'CLIP {number}', whatTitle: 'What is this track?',
      listen: '▶ Play the clip', pause: '❚❚ Pause', listenAgain: '▶ Play the clip again',
      audioError: 'This clip cannot be played. Press Next.',
      unavailable: 'Clip temporarily unavailable', replaced: 'This track will be replaced automatically.',
      tryAnother: 'Try another clip', correctTrack: 'Correct! {artist} — {title}', wasTrack: 'It was {artist} — {title}',
      statement: 'STATEMENT {number}', hitTrue: '🎯 HIT — True', intoxFalse: '🚨 MYTH — False',
      wellDone: 'Well done!', missed: 'Not quite!', exact: 'Correct: {artist} performs “{title}”.',
      falseDetail: 'Myth: “{title}” is performed by {artist}.',
      trackBy: '“{title}” is performed by {artist}.', whoPerforms: 'Who performs “{title}”?',
      whichTitle: 'Which track is performed by {artist}?', question: 'QUESTION {number}',
      goodAnswer: 'Correct!', rightAnswer: 'The correct answer was: {answer}', next: 'Next question →',
      blindPartyName: 'Blind Test Party', intoxGameName: 'Hit or Myth', playNow: '▶ Play now', shareScore: '↗ Share my score', listenRadio: '🎧 Listen to Technorizon', recap: 'Your game recap', saveScore: 'Save my score', yourNickname: 'Your leaderboard nickname', scoreShareText: 'I scored {score} pts at {game} in the Technorizon Game Zone! Can you beat me?', streakCombo: '{count} correct answers in a row', questionOf: 'Question {current} / {total}'
    },
    de: {
      title: 'Technorizon Spiele — Blind Test, Hit oder Mythos und TechnoQuiz',
      description: 'Spiele den Blind Test, Hit oder Mythos und das TechnoQuiz von Technorizon.fr.',
      home: '← Zurück zur Game Zone', info: 'ⓘ Infos', heroTitle: 'Wähle dein Spiel.<br><span>Fordere deine Freunde heraus</span>',
      heroText: 'Musik, Herausforderungen und Punkte in einer Spielhalle 100 % Technorizon',
      profileEyebrow: 'SPIELERPROFIL', profileTitle: 'Dein Benutzername', nickname: 'Benutzernamen eingeben', save: 'Speichern',
      points: 'Punkte', streak: 'Tage in Folge', games: 'Spiele',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit oder Mythos?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Technorizon Blind Test', blindLead: 'Höre den Ausschnitt und finde den Titel. Fünf Songs, vier Antworten, nur eine ist richtig.',
      blindIntro: 'Wähle deinen Modus. Die Ausschnitte dauern bis zu 15 Sekunden.',
      express: '<span>⚡</span><strong>Schnelles Spiel</strong><small>5 Ausschnitte · schnelle Runde</small>',
      party: '<span>🎉</span><strong>Abend mit Freunden</strong><small>25 Ausschnitte · der Reihe nach!</small>',
      trueFalse: 'WAHR ODER FALSCH', intoxLead: 'Eine Aussage über Musik erscheint. Entscheide, ob sie ein Hit… oder ein Mythos ist.',
      intoxIntro: 'Fünf Aussagen testen dein Musikwissen.', intoxStart: 'Hit oder Mythos spielen',
      electro: 'ELEKTRONISCHE MUSIK', quizLead: 'Künstler, Titel und Klassiker: fünf Fragen, um dein Wissen zu zeigen.',
      quizIntro: 'Jede richtige Antwort bringt 75 Punkte.', quizStart: 'TechnoQuiz starten',
      topPlayers: 'TOP-SPIELER', rankingTitle: 'Bestenliste auf diesem Gerät',
      rankingNote: 'Die globale Online-Bestenliste folgt nach der Freigabe dieser ersten Version.',
      footer: '© 2026 Technorizon.fr · Musik ohne Grenzen',
      emptyRanking: 'Sei der Erste in der Bestenliste!', pt: 'Pkt.', pts: 'Pkt.',
      finished: 'Spiel beendet!', added: 'Deine Punkte wurden dem Profil {name} hinzugefügt.', replay: 'Noch einmal spielen',
      preparing: 'Ausschnitt wird vorbereitet…', clip: 'AUSSCHNITT {number}', whatTitle: 'Wie heißt dieser Titel?',
      listen: '▶ Ausschnitt abspielen', pause: '❚❚ Pause', listenAgain: '▶ Ausschnitt erneut abspielen',
      audioError: 'Dieser Ausschnitt kann nicht abgespielt werden. Drücke auf Weiter.',
      unavailable: 'Ausschnitt vorübergehend nicht verfügbar', replaced: 'Dieser Titel wird automatisch ersetzt.',
      tryAnother: 'Anderen Ausschnitt versuchen', correctTrack: 'Richtig! {artist} — {title}', wasTrack: 'Es war {artist} — {title}',
      statement: 'AUSSAGE {number}', hitTrue: '🎯 HIT — Wahr', intoxFalse: '🚨 MYTHOS — Falsch',
      wellDone: 'Gut gemacht!', missed: 'Leider falsch!', exact: 'Richtig: {artist} spielt „{title}“.',
      falseDetail: 'Mythos: „{title}“ ist von {artist}.',
      trackBy: '„{title}“ ist von {artist}.', whoPerforms: 'Wer spielt „{title}“?',
      whichTitle: 'Welcher Titel ist von {artist}?', question: 'FRAGE {number}',
      goodAnswer: 'Richtige Antwort!', rightAnswer: 'Die richtige Antwort war: {answer}', next: 'Nächste Frage →',
      blindPartyName: 'Blind Test Party', intoxGameName: 'Hit oder Mythos'
    },
    es: {
      title: 'Juegos Technorizon — Blind Test, Hit o Mito y TechnoQuiz',
      description: 'Juega al Blind Test, Hit o Mito y TechnoQuiz de Technorizon.fr.',
      home: '← Volver a Game Zone', info: 'ⓘ Información', heroTitle: 'Elige tu juego.<br><span>Desafía a tus amigos</span>',
      heroText: 'Música, retos y puntos en una sala de juegos 100 % Technorizon',
      profileEyebrow: 'PERFIL DEL JUGADOR', profileTitle: 'Tu apodo', nickname: 'Escribe tu apodo', save: 'Guardar',
      points: 'puntos', streak: 'días seguidos', games: 'partidas',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> ¿Hit o Mito?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Blind Test Technorizon', blindLead: 'Escucha el fragmento y encuentra el título. Cinco canciones, cuatro respuestas y solo una correcta.',
      blindIntro: 'Elige tu modo. Los fragmentos duran hasta 15 segundos.',
      express: '<span>⚡</span><strong>Partida rápida</strong><small>5 fragmentos · ronda rápida</small>',
      party: '<span>🎉</span><strong>Noche entre amigos</strong><small>25 fragmentos · ¡por turnos!</small>',
      trueFalse: 'VERDADERO O FALSO', intoxLead: 'Aparece una afirmación musical. Decide si es un hit… o un mito.',
      intoxIntro: 'Cinco afirmaciones para poner a prueba tu cultura musical.', intoxStart: 'Jugar a Hit o Mito',
      electro: 'CULTURA ELECTRÓNICA', quizLead: 'Artistas, títulos y clásicos: cinco preguntas para demostrar lo que sabes.',
      quizIntro: 'Cada respuesta correcta suma 75 puntos.', quizStart: 'Iniciar TechnoQuiz',
      topPlayers: 'MEJORES JUGADORES', rankingTitle: 'Clasificación en este dispositivo',
      rankingNote: 'La clasificación general en línea llegará tras validar esta primera versión.',
      footer: '© 2026 Technorizon.fr · La música sin fronteras',
      emptyRanking: '¡Sé el primero en la clasificación!', pt: 'pto.', pts: 'pts',
      finished: '¡Partida terminada!', added: 'Tus puntos se han añadido al perfil de {name}.', replay: 'Volver a jugar',
      preparing: 'Preparando el fragmento…', clip: 'FRAGMENTO {number}', whatTitle: '¿Cuál es este título?',
      listen: '▶ Escuchar el fragmento', pause: '❚❚ Pausa', listenAgain: '▶ Volver a escuchar',
      audioError: 'No se puede reproducir este fragmento. Pulsa Siguiente.',
      unavailable: 'Fragmento no disponible temporalmente', replaced: 'Esta canción se sustituirá automáticamente.',
      tryAnother: 'Probar otro fragmento', correctTrack: '¡Correcto! {artist} — {title}', wasTrack: 'Era {artist} — {title}',
      statement: 'AFIRMACIÓN {number}', hitTrue: '🎯 HIT — Verdadero', intoxFalse: '🚨 MITO — Falso',
      wellDone: '¡Bien visto!', missed: '¡Incorrecto!', exact: 'Correcto: {artist} interpreta «{title}».',
      falseDetail: 'Mito: «{title}» está interpretada por {artist}.',
      trackBy: '«{title}» está interpretada por {artist}.', whoPerforms: '¿Quién interpreta «{title}»?',
      whichTitle: '¿Qué canción interpreta {artist}?', question: 'PREGUNTA {number}',
      goodAnswer: '¡Respuesta correcta!', rightAnswer: 'La respuesta correcta era: {answer}', next: 'Siguiente pregunta →',
      blindPartyName: 'Blind Test Fiesta', intoxGameName: 'Hit o Mito'
    },
    it: {
      title: 'Giochi Technorizon — Blind Test, Hit o Mito e TechnoQuiz',
      description: 'Gioca al Blind Test, Hit o Mito e TechnoQuiz di Technorizon.fr.',
      home: '← Torna alla Game Zone', info: 'ⓘ Info', heroTitle: 'Scegli il tuo gioco.<br><span>Sfida i tuoi amici</span>',
      heroText: 'Musica, sfide e punti in una sala giochi 100% Technorizon',
      profileEyebrow: 'PROFILO GIOCATORE', profileTitle: 'Il tuo nickname', nickname: 'Inserisci il nickname', save: 'Salva',
      points: 'punti', streak: 'giorni di serie', games: 'partite',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit o Mito?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Blind Test Technorizon', blindLead: 'Ascolta l’estratto e trova il titolo. Cinque brani, quattro risposte, una sola corretta.',
      blindIntro: 'Scegli la modalità. Gli estratti durano fino a 15 secondi.',
      express: '<span>⚡</span><strong>Partita rapida</strong><small>5 estratti · sfida veloce</small>',
      party: '<span>🎉</span><strong>Serata tra amici</strong><small>25 estratti · a turno!</small>',
      trueFalse: 'VERO O FALSO', intoxLead: 'Appare un’affermazione musicale. Decidi se è un hit… o un mito.',
      intoxIntro: 'Cinque affermazioni per mettere alla prova la tua cultura musicale.', intoxStart: 'Gioca a Hit o Mito',
      electro: 'CULTURA ELETTRONICA', quizLead: 'Artisti, titoli e classici: cinque domande per mostrare ciò che sai.',
      quizIntro: 'Ogni risposta corretta vale 75 punti.', quizStart: 'Avvia TechnoQuiz',
      topPlayers: 'MIGLIORI GIOCATORI', rankingTitle: 'Classifica su questo dispositivo',
      rankingNote: 'La classifica generale online arriverà dopo la convalida di questa prima versione.',
      footer: '© 2026 Technorizon.fr · La musica senza frontiere',
      emptyRanking: 'Sii il primo in classifica!', pt: 'pt', pts: 'pt',
      finished: 'Partita terminata!', added: 'I tuoi punti sono stati aggiunti al profilo di {name}.', replay: 'Gioca ancora',
      preparing: 'Preparazione dell’estratto…', clip: 'ESTRATTO {number}', whatTitle: 'Qual è questo titolo?',
      listen: '▶ Ascolta l’estratto', pause: '❚❚ Pausa', listenAgain: '▶ Riascolta l’estratto',
      audioError: 'Impossibile riprodurre questo estratto. Premi Avanti.',
      unavailable: 'Estratto temporaneamente non disponibile', replaced: 'Questo brano verrà sostituito automaticamente.',
      tryAnother: 'Prova un altro estratto', correctTrack: 'Corretto! {artist} — {title}', wasTrack: 'Era {artist} — {title}',
      statement: 'AFFERMAZIONE {number}', hitTrue: '🎯 HIT — Vero', intoxFalse: '🚨 MITO — Falso',
      wellDone: 'Ben fatto!', missed: 'Sbagliato!', exact: 'Esatto: {artist} interpreta «{title}».',
      falseDetail: 'Mito: «{title}» è interpretato da {artist}.',
      trackBy: '«{title}» è interpretato da {artist}.', whoPerforms: 'Chi interpreta «{title}»?',
      whichTitle: 'Quale brano è interpretato da {artist}?', question: 'DOMANDA {number}',
      goodAnswer: 'Risposta corretta!', rightAnswer: 'La risposta corretta era: {answer}', next: 'Domanda successiva →',
      blindPartyName: 'Blind Test Serata', intoxGameName: 'Hit o Mito'
    },
    pt: {
      title: 'Jogos Technorizon — Blind Test, Hit ou Mito e TechnoQuiz',
      description: 'Jogue o Blind Test, Hit ou Mito e TechnoQuiz da Technorizon.fr.',
      home: '← Voltar à Game Zone', info: 'ⓘ Informações', heroTitle: 'Escolhe o teu jogo.<br><span>Desafia os teus amigos</span>',
      heroText: 'Música, desafios e pontos numa sala de jogos 100% Technorizon',
      profileEyebrow: 'PERFIL DO JOGADOR', profileTitle: 'O teu nome', nickname: 'Introduz o teu nome', save: 'Guardar',
      points: 'pontos', streak: 'dias seguidos', games: 'partidas',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit ou Mito?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Blind Test Technorizon', blindLead: 'Ouve o excerto e encontra o título. Cinco músicas, quatro respostas e apenas uma correta.',
      blindIntro: 'Escolhe o modo. Os excertos duram até 15 segundos.',
      express: '<span>⚡</span><strong>Partida rápida</strong><small>5 excertos · ronda rápida</small>',
      party: '<span>🎉</span><strong>Noite entre amigos</strong><small>25 excertos · cada um na sua vez!</small>',
      trueFalse: 'VERDADEIRO OU FALSO', intoxLead: 'Surge uma afirmação musical. Decide se é um hit… ou um mito.',
      intoxIntro: 'Cinco afirmações para testar a tua cultura musical.', intoxStart: 'Jogar Hit ou Mito',
      electro: 'CULTURA ELETRÓNICA', quizLead: 'Artistas, títulos e clássicos: cinco perguntas para mostrares o que sabes.',
      quizIntro: 'Cada resposta correta vale 75 pontos.', quizStart: 'Iniciar TechnoQuiz',
      topPlayers: 'MELHORES JOGADORES', rankingTitle: 'Classificação neste dispositivo',
      rankingNote: 'A classificação geral online chegará após a validação desta primeira versão.',
      footer: '© 2026 Technorizon.fr · A música sem fronteiras',
      emptyRanking: 'Sê o primeiro na classificação!', pt: 'pt', pts: 'pts',
      finished: 'Partida terminada!', added: 'Os teus pontos foram adicionados ao perfil de {name}.', replay: 'Jogar novamente',
      preparing: 'A preparar o excerto…', clip: 'EXCERTO {number}', whatTitle: 'Qual é este título?',
      listen: '▶ Ouvir o excerto', pause: '❚❚ Pausa', listenAgain: '▶ Ouvir novamente',
      audioError: 'Não foi possível reproduzir este excerto. Carrega em Seguinte.',
      unavailable: 'Excerto temporariamente indisponível', replaced: 'Esta música será substituída automaticamente.',
      tryAnother: 'Tentar outro excerto', correctTrack: 'Correto! {artist} — {title}', wasTrack: 'Era {artist} — {title}',
      statement: 'AFIRMAÇÃO {number}', hitTrue: '🎯 HIT — Verdadeiro', intoxFalse: '🚨 MITO — Falso',
      wellDone: 'Muito bem!', missed: 'Errado!', exact: 'Correto: {artist} interpreta «{title}».',
      falseDetail: 'Mito: «{title}» é interpretado por {artist}.',
      trackBy: '«{title}» é interpretado por {artist}.', whoPerforms: 'Quem interpreta «{title}»?',
      whichTitle: 'Que música é interpretada por {artist}?', question: 'PERGUNTA {number}',
      goodAnswer: 'Resposta correta!', rightAnswer: 'A resposta correta era: {answer}', next: 'Pergunta seguinte →',
      blindPartyName: 'Blind Test Festa', intoxGameName: 'Hit ou Mito'
    },
    nl: {
      title: 'Technorizon Games — Blind Test, Hit of Mythe en TechnoQuiz',
      description: 'Speel de Blind Test, Hit of Mythe en TechnoQuiz van Technorizon.fr.',
      home: '← Terug naar Game Zone', info: 'ⓘ Info', heroTitle: 'Kies je spel.<br><span>Daag je vrienden uit</span>',
      heroText: 'Muziek, uitdagingen en punten in een 100% Technorizon-speelhal',
      profileEyebrow: 'SPELERS PROFIEL', profileTitle: 'Je bijnaam', nickname: 'Vul je bijnaam in', save: 'Opslaan',
      points: 'punten', streak: 'dagen op rij', games: 'spellen',
      blindTab: '<span>🎧</span> Blind Test', intoxTab: '<span>⚡</span> Hit of Mythe?', quizTab: '<span>🧠</span> TechnoQuiz',
      blindTitle: 'Technorizon Blind Test', blindLead: 'Luister naar het fragment en vind de titel. Vijf nummers, vier antwoorden, slechts één is juist.',
      blindIntro: 'Kies je modus. Fragmenten duren maximaal 15 seconden.',
      express: '<span>⚡</span><strong>Snel spel</strong><small>5 fragmenten · snelle ronde</small>',
      party: '<span>🎉</span><strong>Avond met vrienden</strong><small>25 fragmenten · om de beurt!</small>',
      trueFalse: 'WAAR OF ONWAAR', intoxLead: 'Er verschijnt een muziekstelling. Bepaal of het een hit… of een mythe is.',
      intoxIntro: 'Vijf stellingen om je muziekkennis te testen.', intoxStart: 'Speel Hit of Mythe',
      electro: 'ELEKTRONISCHE MUZIEK', quizLead: 'Artiesten, titels en klassiekers: vijf vragen om je kennis te tonen.',
      quizIntro: 'Elk goed antwoord levert 75 punten op.', quizStart: 'Start TechnoQuiz',
      topPlayers: 'TOPSPELERS', rankingTitle: 'Ranglijst op dit apparaat',
      rankingNote: 'De algemene online ranglijst volgt na goedkeuring van deze eerste versie.',
      footer: '© 2026 Technorizon.fr · Muziek zonder grenzen',
      emptyRanking: 'Wees de eerste in de ranglijst!', pt: 'pt', pts: 'pt',
      finished: 'Spel afgelopen!', added: 'Je punten zijn toegevoegd aan het profiel van {name}.', replay: 'Opnieuw spelen',
      preparing: 'Fragment voorbereiden…', clip: 'FRAGMENT {number}', whatTitle: 'Welk nummer is dit?',
      listen: '▶ Fragment afspelen', pause: '❚❚ Pauze', listenAgain: '▶ Fragment opnieuw afspelen',
      audioError: 'Dit fragment kan niet worden afgespeeld. Druk op Volgende.',
      unavailable: 'Fragment tijdelijk niet beschikbaar', replaced: 'Dit nummer wordt automatisch vervangen.',
      tryAnother: 'Probeer een ander fragment', correctTrack: 'Juist! {artist} — {title}', wasTrack: 'Het was {artist} — {title}',
      statement: 'STELLING {number}', hitTrue: '🎯 HIT — Waar', intoxFalse: '🚨 MYTHE — Onwaar',
      wellDone: 'Goed gezien!', missed: 'Helaas fout!', exact: 'Juist: {artist} voert “{title}” uit.',
      falseDetail: 'Mythe: “{title}” wordt uitgevoerd door {artist}.',
      trackBy: '“{title}” wordt uitgevoerd door {artist}.', whoPerforms: 'Wie voert “{title}” uit?',
      whichTitle: 'Welk nummer wordt uitgevoerd door {artist}?', question: 'VRAAG {number}',
      goodAnswer: 'Goed antwoord!', rightAnswer: 'Het juiste antwoord was: {answer}', next: 'Volgende vraag →',
      blindPartyName: 'Blind Test Feest', intoxGameName: 'Hit of Mythe'
    },
    pl: {
      title:'Gry Technorizon — Blind Test, Hit czy Mit i TechnoQuiz',description:'Zagraj w Blind Test, Hit czy Mit i TechnoQuiz na Technorizon.fr.',home:'← Powrót do Game Zone',info:'ⓘ Informacje',heroTitle:'Wybierz grę.<br><span>Rzuć wyzwanie znajomym</span>',heroText:'Muzyka, wyzwania i punkty w strefie gier Technorizon',profileEyebrow:'PROFIL GRACZA',profileTitle:'Twój pseudonim',nickname:'Wpisz pseudonim',save:'Zapisz',points:'punkty',streak:'dni z rzędu',games:'gry',blindTab:'<span>🎧</span> Blind Test',intoxTab:'<span>⚡</span> Hit czy Mit?',quizTab:'<span>🧠</span> TechnoQuiz',blindTitle:'Blind Test Technorizon',blindLead:'Posłuchaj fragmentu i odgadnij tytuł. Pięć utworów, cztery odpowiedzi, tylko jedna poprawna.',blindIntro:'Wybierz tryb. Fragmenty trwają do 15 sekund.',express:'<span>⚡</span><strong>Szybka gra</strong><small>5 fragmentów · szybka runda</small>',party:'<span>🎉</span><strong>Wieczór ze znajomymi</strong><small>25 fragmentów · grajcie na zmianę!</small>',trueFalse:'PRAWDA CZY FAŁSZ',intoxLead:'Pojawia się stwierdzenie muzyczne. Zdecyduj, czy to hit… czy mit.',intoxIntro:'Pięć stwierdzeń sprawdzających Twoją wiedzę muzyczną.',intoxStart:'Zagraj w Hit czy Mit',electro:'MUZYKA ELEKTRONICZNA',quizLead:'Artyści, utwory i klasyki: pięć pytań, by sprawdzić swoją wiedzę.',quizIntro:'Każda poprawna odpowiedź daje 75 punktów.',quizStart:'Uruchom TechnoQuiz',topPlayers:'NAJLEPSI GRACZE',rankingTitle:'Ranking online',rankingNote:'',footer:'© 2026 Technorizon.fr · Muzyka bez granic',emptyRanking:'Zajmij pierwsze miejsce w rankingu!',pt:'pkt',pts:'pkt',finished:'Koniec gry!',added:'Punkty dodano do profilu {name}.',replay:'Zagraj ponownie',preparing:'Przygotowywanie fragmentu…',clip:'FRAGMENT {number}',whatTitle:'Jaki to utwór?',listen:'▶ Odtwórz fragment',pause:'❚❚ Pauza',listenAgain:'▶ Odtwórz ponownie',audioError:'Nie można odtworzyć fragmentu. Naciśnij Dalej.',unavailable:'Fragment chwilowo niedostępny',replaced:'Ten utwór zostanie automatycznie zastąpiony.',tryAnother:'Spróbuj innego fragmentu',correctTrack:'Dobrze! {artist} — {title}',wasTrack:'To było {artist} — {title}',statement:'STWIERDZENIE {number}',hitTrue:'🎯 HIT — Prawda',intoxFalse:'🚨 MIT — Fałsz',wellDone:'Brawo!',missed:'Niestety!',exact:'Dokładnie: {artist} wykonuje „{title}”.',falseDetail:'Mit: „{title}” wykonuje {artist}.',trackBy:'„{title}” wykonuje {artist}.',whoPerforms:'Kto wykonuje „{title}”?',whichTitle:'Który utwór wykonuje {artist}?',question:'PYTANIE {number}',goodAnswer:'Dobra odpowiedź!',rightAnswer:'Poprawna odpowiedź to: {answer}',next:'Następne pytanie →',blindPartyName:'Blind Test Impreza',intoxGameName:'Hit czy Mit'
    },
    ja: {
      title:'Technorizonゲーム — Blind Test・Hit or Myth・TechnoQuiz',description:'Technorizon.frのBlind Test、Hit or Myth、TechnoQuizで遊ぼう。',home:'← Game Zoneに戻る',info:'ⓘ 情報',heroTitle:'ゲームを選ぼう。<br><span>友だちに挑戦</span>',heroText:'音楽、チャレンジ、ポイントを楽しむTechnorizonゲームゾーン',profileEyebrow:'プレイヤープロフィール',profileTitle:'ニックネーム',nickname:'ニックネームを入力',save:'保存',points:'ポイント',streak:'連続日数',games:'ゲーム',blindTab:'<span>🎧</span> Blind Test',intoxTab:'<span>⚡</span> Hit or Myth?',quizTab:'<span>🧠</span> TechnoQuiz',blindTitle:'Technorizon Blind Test',blindLead:'音源を聴いて曲名を当てよう。5曲、4つの選択肢、正解は1つ。',blindIntro:'モードを選択。音源は最大15秒です。',express:'<span>⚡</span><strong>クイックゲーム</strong><small>5曲 · 短時間プレイ</small>',party:'<span>🎉</span><strong>友だちとパーティー</strong><small>25曲 · 交代でプレイ！</small>',trueFalse:'○か×か',intoxLead:'音楽に関する文章が表示されます。正しいか間違いかを当てよう。',intoxIntro:'5つの問題で音楽知識をチェック。',intoxStart:'Hit or Mythをプレイ',electro:'エレクトロニック音楽',quizLead:'アーティスト、曲、名曲について5問に挑戦。',quizIntro:'正解すると75ポイント。',quizStart:'TechnoQuizを開始',topPlayers:'トッププレイヤー',rankingTitle:'オンラインランキング',rankingNote:'',footer:'© 2026 Technorizon.fr · 国境のない音楽',emptyRanking:'ランキングの最初のプレイヤーになろう！',pt:'pt',pts:'pt',finished:'ゲーム終了！',added:'{name}のプロフィールにポイントを追加しました。',replay:'もう一度プレイ',preparing:'音源を準備中…',clip:'音源 {number}',whatTitle:'この曲は？',listen:'▶ 音源を聴く',pause:'❚❚ 一時停止',listenAgain:'▶ もう一度聴く',audioError:'この音源を再生できません。「次へ」を押してください。',unavailable:'音源は一時的に利用できません',replaced:'この曲は自動的に別の曲へ置き換えられます。',tryAnother:'別の音源を試す',correctTrack:'正解！ {artist} — {title}',wasTrack:'正解は {artist} — {title}',statement:'問題 {number}',hitTrue:'🎯 HIT — 正しい',intoxFalse:'🚨 MYTH — 間違い',wellDone:'正解！',missed:'残念！',exact:'正解：{artist} の「{title}」。',falseDetail:'間違い：「{title}」は {artist} の曲です。',trackBy:'「{title}」は {artist} の曲です。',whoPerforms:'「{title}」を歌っているのは？',whichTitle:'{artist} の曲はどれ？',question:'問題 {number}',goodAnswer:'正解！',rightAnswer:'正解は：{answer}',next:'次の問題 →',blindPartyName:'Blind Test パーティー',intoxGameName:'Hit or Myth'
    }
  };
  const JAYA_HOST = {
    fr: { label: 'JAYA · MAÎTRESSE DE JEU', blindAsk: 'Écoute bien cet extrait… Sauras-tu retrouver le titre ?', correct: 'Bien joué ! Tu as trouvé 😎', wrong: 'Presque ! Regarde bien la bonne réponse 😉', finished: 'Partie terminée ! Voyons ton score.' },
    en: { label: 'JAYA · GAME HOST', blindAsk: 'Listen carefully… Can you name this track?', correct: 'Well played! You got it 😎', wrong: 'Almost! Take a look at the correct answer 😉', finished: 'Game over! Let’s see your score.' },
    de: { label: 'JAYA · SPIELLEITERIN', blindAsk: 'Hör gut zu… Erkennst du diesen Titel?', correct: 'Gut gespielt! Das ist richtig 😎', wrong: 'Fast! Schau dir die richtige Antwort an 😉', finished: 'Spiel beendet! Sehen wir uns deinen Punktestand an.' },
    es: { label: 'JAYA · PRESENTADORA', blindAsk: 'Escucha bien… ¿Sabrás reconocer este tema?', correct: '¡Bien jugado! Has acertado 😎', wrong: '¡Casi! Mira la respuesta correcta 😉', finished: '¡Partida terminada! Veamos tu puntuación.' },
    it: { label: 'JAYA · CONDUTTRICE', blindAsk: 'Ascolta bene… Riconoscerai questo brano?', correct: 'Ottimo! Hai indovinato 😎', wrong: 'Quasi! Guarda la risposta corretta 😉', finished: 'Partita terminata! Vediamo il tuo punteggio.' },
    pt: { label: 'JAYA · APRESENTADORA', blindAsk: 'Ouve com atenção… Consegues reconhecer este título?', correct: 'Muito bem! Acertaste 😎', wrong: 'Quase! Vê a resposta correta 😉', finished: 'Jogo terminado! Vamos ver a tua pontuação.' },
    nl: { label: 'JAYA · SPELLEIDER', blindAsk: 'Luister goed… Herken jij dit nummer?', correct: 'Goed gespeeld! Dat is juist 😎', wrong: 'Bijna! Bekijk het juiste antwoord 😉', finished: 'Spel afgelopen! Laten we je score bekijken.' },
    pl:{label:'JAYA · PROWADZĄCA',blindAsk:'Słuchaj uważnie… Rozpoznasz ten utwór?',correct:'Brawo! Dobra odpowiedź 😎',wrong:'Prawie! Spójrz na poprawną odpowiedź 😉',finished:'Koniec gry! Zobaczmy Twój wynik.'},
    ja:{label:'JAYA · ゲームホスト',blindAsk:'よく聴いて… この曲がわかるかな？',correct:'正解！お見事 😎',wrong:'惜しい！正解を確認してね 😉',finished:'ゲーム終了！スコアを見てみよう。'}
  };

  // Chantier 2 : Jaya maîtresse de cérémonie, réactions variées
  const JAYA_VARIED = {
    fr: {
      correct: ['Bien joué ! Tu as trouvé 😎', 'Yes ! Ça, c’est un vrai hit 🎧', 'Excellent, tu connais tes classiques !', 'Bravo, la piste de danse est à toi ✨'],
      wrong: ['Presque ! Regarde bien la bonne réponse 😉', 'Raté de peu… La prochaine est pour toi !', 'Ce n’était pas celui-là, mais tu vas te rattraper 🎶'],
      combo: '🔥 {count} bonnes réponses d’affilée ! Tu es en feu, continue !',
      welcomeNew: 'Bienvenue dans la Game Zone ! Moi c’est Jaya, je vais animer tes parties. Choisis un jeu pour commencer 🎧',
      welcomeBack: 'Content de te revoir {name} ! Niveau {level}, on continue sur la piste ? 🎧',
      welcomeStreak: '🔥 {streak} jours de série, {name} ! Jaya est fière de toi, on garde le rythme ?',
      finalPerfect: 'Sans faute ! Performance de légende, je m’incline 😎🏆',
      finalGreat: 'Superbe partie ! Tu connais vraiment ta dance 🎧✨',
      finalGood: 'Bien joué ! Encore un effort et le podium est à toi 🎶',
      finalEncourage: 'Partie terminée ! Chaque partie te rapproche du niveau supérieur, rejoue quand tu veux 😉',
      defiSoon: 'Le Défi du jour arrive très bientôt : même défi pour tous, podium chaque jour. Je te préviendrai ici même 🏆'
    },
    en: {
      correct: ['Well played! You got it 😎', 'Yes! That is a real hit 🎧', 'Excellent, you know your classics!', 'Bravo, the dancefloor is yours ✨'],
      wrong: ['Almost! Take a look at the correct answer 😉', 'Just missed it… The next one is yours!', 'Not that one, but you will bounce back 🎶'],
      combo: '🔥 {count} correct answers in a row! You are on fire, keep going!',
      welcomeNew: 'Welcome to the Game Zone! I am Jaya, your game host. Pick a game to start 🎧',
      welcomeBack: 'Good to see you again {name}! Level {level}, shall we keep dancing? 🎧',
      welcomeStreak: '🔥 {streak}-day streak, {name}! Jaya is proud of you, keep the rhythm going?',
      finalPerfect: 'Flawless! A legendary performance 😎🏆',
      finalGreat: 'Great game! You really know your dance music 🎧✨',
      finalGood: 'Well played! One more push and the podium is yours 🎶',
      finalEncourage: 'Game over! Every game brings you closer to the next level, play again anytime 😉',
      defiSoon: 'The Daily Challenge is coming very soon: same challenge for everyone, a podium every day. I will announce it right here 🏆'
    }
  };
  const jayaVaried = key => (JAYA_VARIED[lang] || JAYA_VARIED.en)[key];
  const pickVaried = list => list[Math.floor(Math.random() * list.length)];
  const GZ_COPY = {
    fr: { homeEyebrow:'GAME ZONE TECHNORIZON', homeTitle:'Choisis ton défi', blindCard:'Écoute l’extrait, retrouve le titre.', intoxCard:'Vrai hit ou belle intox ?', quizCard:'Anecdotes et culture électro.', soon:'AUJOURD’HUI', defiTitle:'Défi du jour', defiCard:'5 questions, les mêmes pour tous aujourd’hui, podium annoncé par Jaya et ligue de la semaine.', soonCta:'Jouer le défi →', play:'Jouer →', levelEyebrow:'TON NIVEAU', badgesEyebrow:'TES BADGES', nextLevel:'Plus que {points} pts avant {level}', maxLevel:'Niveau maximum atteint 👑', badgesCount:'{earned} / {total} badges', imageFacebook:'📸 Image pour Facebook', imageSaved:'Image de résultat téléchargée ✓ Partage-la sur Facebook !', imageShared:'Image de résultat partagée ✓', levelUp:'🎉 Nouveau niveau : {level} !', newBadge:'🏅 Nouveau badge : {badge}', rankLabel:'Rang', levelLabel:'Niveau', duelCard:'5 questions, envoie ton lien.', partyCard:'2 à 6 joueurs, même téléphone, équipes et manche finale.' },
    en: { homeEyebrow:'TECHNORIZON GAME ZONE', homeTitle:'Pick your challenge', blindCard:'Listen to the clip, name the track.', intoxCard:'Real hit or clever myth?', quizCard:'Anecdotes and electro culture.', soon:'TODAY', defiTitle:'Daily Challenge', defiCard:'5 questions, the same for everyone today, Jaya announcing the podium and the weekly league.', soonCta:'Play the challenge →', play:'Play →', levelEyebrow:'YOUR LEVEL', badgesEyebrow:'YOUR BADGES', nextLevel:'{points} pts to go before {level}', maxLevel:'Maximum level reached 👑', badgesCount:'{earned} / {total} badges', imageFacebook:'📸 Image for Facebook', imageSaved:'Result image downloaded ✓ Share it on Facebook!', imageShared:'Result image shared ✓', levelUp:'🎉 New level: {level}!', newBadge:'🏅 New badge: {badge}', rankLabel:'Rank', levelLabel:'Level', duelCard:'5 questions, send your link.', partyCard:'2 to 6 players, same phone, teams and a final round.' }
  };
  const gz = (key, vars = {}) => ((GZ_COPY[lang] || GZ_COPY.en)[key] || key).replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '');

  // Chantier 3 : Blind Test niveau supérieur (textes FR/EN, repli EN comme chantier 2)
  const BT_COPY = {
    fr: { difficulty:'Difficulté', questionType:'Question', pack:'Pack',
      diffFacile:'Facile · 15 s', diffClub:'Club · 7 s', diffExpert:'Expert · 3 s', diffJaya:'Jaya Challenge · intro',
      qTitle:'Titre', qArtist:'Artiste', qBoth:'Titre + artiste', qMix:'Mix surprise',
      packAll:'Tous les titres', packEurodance90:'Eurodance 90’s', packTrance:'Trance & Club', packFrench:'French Touch',
      packEdm2010:'EDM 2010', packBackintime:'Back In Time', packClub:'Technorizon Club', packFurax:'Technorizon Furax',
      setupNote:'{count} titres dans ce pack · {diff} · bonus de rapidité et combos, jokers inclus',
      askTitle:'Quel est ce titre ?', askArtist:'Qui interprète ce titre ?', askBoth:'Quel titre, et par qui ?',
      jokers:'Jokers', jokerReplay:'🔁 Réécoute', jokerFifty:'✂️ 50/50', jokerArtist:'🎤 Indice artiste', jokerDecade:'📅 Indice décennie',
      hintArtist:'Indice : l’artiste commence par « {letter} »', hintDecade:'Indice : un classique des années {decade}',
      pointsDetail:'+{total} pts · base {base} · rapidité +{speed} · combo +{combo} · difficulté +{diff} · question +{qtype}',
      decadeLine:'Classique {decade} de la banque Technorizon', requestTrack:'🎧 Demander ce titre sur Technorizon',
      requestCopied:'Titre copié ! Colle-le dans ta dédicace pour le demander à l’antenne ✓',
      requestOpen:'Écris ce titre dans ta dédicace pour le demander à l’antenne',
      timeUp:'Temps écoulé !', replayUsed:'Réécoute utilisée, à toi de jouer !', noJoker:'Joker épuisé pour cette partie',
      clipIntro:'Intro seulement… Jaya ne te laisse que le début !' },
    en: { difficulty:'Difficulty', questionType:'Question', pack:'Pack',
      diffFacile:'Easy · 15 s', diffClub:'Club · 7 s', diffExpert:'Expert · 3 s', diffJaya:'Jaya Challenge · intro',
      qTitle:'Title', qArtist:'Artist', qBoth:'Title + artist', qMix:'Surprise mix',
      packAll:'All tracks', packEurodance90:'Eurodance 90s', packTrance:'Trance & Club', packFrench:'French Touch',
      packEdm2010:'EDM 2010', packBackintime:'Back In Time', packClub:'Technorizon Club', packFurax:'Technorizon Furax',
      setupNote:'{count} tracks in this pack · {diff} · speed bonus and combos, jokers included',
      askTitle:'What is this track?', askArtist:'Who performs this track?', askBoth:'Which title, and by whom?',
      jokers:'Jokers', jokerReplay:'🔁 Replay', jokerFifty:'✂️ 50/50', jokerArtist:'🎤 Artist hint', jokerDecade:'📅 Decade hint',
      hintArtist:'Hint: the artist starts with “{letter}”', hintDecade:'Hint: a {decade} classic',
      pointsDetail:'+{total} pts · base {base} · speed +{speed} · combo +{combo} · difficulty +{diff} · question +{qtype}',
      decadeLine:'A {decade} classic from the Technorizon bank', requestTrack:'🎧 Request this track on Technorizon',
      requestCopied:'Track copied! Paste it into your dedication to request it on air ✓',
      requestOpen:'Write this track in your dedication to request it on air',
      timeUp:'Time up!', replayUsed:'Replay used, your move!', noJoker:'Joker used up for this game',
      clipIntro:'Intro only… Jaya only lets you hear the start!' }
  };
  const bt = (key, vars = {}) => ((BT_COPY[lang] || BT_COPY.en)[key] || key).replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '');
  const jayaCopy = key => (JAYA_HOST[lang] || JAYA_HOST.fr)[key];
  const jayaHost = (message, mood = 'ask') => `<div class="jaya-game-host ${mood}"><img class="jaya-game-avatar" src="/JayaV2.jpg" alt="Jaya"><div class="jaya-game-bubble"><span class="jaya-game-name">${escapeHtml(jayaCopy('label'))}</span><p class="jaya-game-text">${escapeHtml(message)}</p></div></div>`;
  function setJayaReaction(stage, correct, combo = 0) {
    const host = stage.querySelector('.jaya-game-host');
    if (!host) return;
    host.classList.remove('ask', 'correct', 'wrong');
    host.classList.add(correct ? 'correct' : 'wrong');
    const message = host.querySelector('.jaya-game-text');
    if (!message) return;
    if (correct && combo >= 3) message.textContent = jayaVaried('combo').replace('{count}', combo);
    else if (JAYA_VARIED[lang]) message.textContent = pickVaried(jayaVaried(correct ? 'correct' : 'wrong'));
    else message.textContent = jayaCopy(correct ? 'correct' : 'wrong');
  }
  function jayaFinalMessage(correctCount, totalCount) {
    if (!totalCount) return jayaCopy('finished');
    const ratio = correctCount / totalCount;
    if (ratio === 1) return jayaVaried('finalPerfect');
    if (ratio >= 0.8) return jayaVaried('finalGreat');
    if (ratio >= 0.5) return jayaVaried('finalGood');
    return jayaVaried('finalEncourage');
  }

  const t = (key, vars = {}) => (I18N[lang][key] ?? I18N.fr[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
  const setText = (selector, key) => { const node = document.querySelector(selector); if (node) node.textContent = t(key); };
  const setHtml = (selector, key) => { const node = document.querySelector(selector); if (node) node.innerHTML = t(key); };
  function applyLanguage() {
    document.documentElement.lang = REGION_LOCALES[region];
    document.title = t('title');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = t('description');
    const picker = document.querySelector('#game-language-select');
    if (picker) picker.value = region;
    setText('.games-home', 'home'); setText('.games-info-link', 'info');
    setHtml('.games-hero h1', 'heroTitle'); setText('.games-hero p', 'heroText');
    setText('.player-card .eyebrow', 'profileEyebrow'); setText('#profile-title', 'profileTitle');
    const nickname = document.querySelector('#player-name'); if (nickname) nickname.placeholder = t('nickname');
    setText('#profile-form button', 'save');
    setText('.profile-stats div:nth-child(1) span', 'points');
    setText('.profile-stats div:nth-child(2) span', 'streak');
    setText('.profile-stats div:nth-child(3) span', 'games');
    setHtml('.game-tab[data-game="blind"]', 'blindTab'); setHtml('.game-tab[data-game="intox"]', 'intoxTab'); setHtml('.game-tab[data-game="quiz"]', 'quizTab');
    setText('#blind-title', 'blindTitle'); setText('#game-blind .game-lead', 'blindLead'); setText('#blind-stage > p', 'blindIntro');
    const eraCopy={fr:'Choisis ton époque',en:'Choose your era',de:'Wähle deine Epoche',es:'Elige tu época',it:'Scegli la tua epoca',pt:'Escolhe a tua época',nl:'Kies je periode',pl:'Wybierz epokę',ja:'年代を選んでください'}; document.querySelectorAll('.decade-picker > span').forEach(node => { node.textContent = eraCopy[lang] || eraCopy.fr; });
    const allEraCopy={fr:'Toutes époques',en:'All eras',de:'Alle Epochen',es:'Todas las épocas',it:'Tutte le epoche',pt:'Todas as épocas',nl:'Alle periodes',pl:'Wszystkie epoki',ja:'すべての年代'}; document.querySelectorAll('.decade-btn[data-decade="all"]').forEach(node => { node.textContent = allEraCopy[lang] || allEraCopy.fr; });
    setHtml('#blind-start', 'express'); setHtml('#blind-party', 'party');
    setText('#game-intox .secondary-badge', 'trueFalse'); setText('#game-intox .game-lead', 'intoxLead'); setText('#intox-stage > p', 'intoxIntro'); setText('#intox-start', 'intoxStart');
    setText('#game-quiz .secondary-badge', 'electro'); setText('#game-quiz .game-lead', 'quizLead'); setText('#quiz-stage > p', 'quizIntro'); setText('#quiz-start', 'quizStart');
    setText('.ranking-card .eyebrow', 'topPlayers'); setText('#ranking-title', 'rankingTitle'); setText('.ranking-note', 'rankingNote'); setText('.games-footer', 'footer');
    const fullRankingCopy = {
      fr:['🌍 Voir le classement complet','🌍 Classement complet','Rechercher un pseudo','Rechercher','Afficher les 50 suivants','Fermer'],
      en:['🌍 View full ranking','🌍 Full ranking','Search for a nickname','Search','Show next 50','Close'],
      de:['🌍 Vollständige Rangliste anzeigen','🌍 Vollständige Rangliste','Nickname suchen','Suchen','Nächste 50 anzeigen','Schließen'],
      es:['🌍 Ver clasificación completa','🌍 Clasificación completa','Buscar un apodo','Buscar','Mostrar los 50 siguientes','Cerrar'],
      it:['🌍 Vedi classifica completa','🌍 Classifica completa','Cerca un nickname','Cerca','Mostra i prossimi 50','Chiudi'],
      pt:['🌍 Ver classificação completa','🌍 Classificação completa','Procurar um nome','Procurar','Mostrar os próximos 50','Fechar'],
      nl:['🌍 Volledige ranglijst bekijken','🌍 Volledige ranglijst','Zoek een nickname','Zoeken','Volgende 50 tonen','Sluiten'],
      pl:['🌍 Zobacz pełny ranking','🌍 Pełny ranking','Szukaj pseudonimu','Szukaj','Pokaż następnych 50','Zamknij'],
      ja:['🌍 ランキングをすべて見る','🌍 全ランキング','ニックネームを検索','検索','次の50件を表示','閉じる']
    };
    const rc = fullRankingCopy[lang] || fullRankingCopy.fr;
    const openRanking = document.querySelector('#open-full-ranking'); if (openRanking) openRanking.textContent = rc[0];
    const fullTitle = document.querySelector('.full-ranking-head h3'); if (fullTitle) fullTitle.textContent = rc[1];
    const rankingSearch = document.querySelector('#ranking-search'); if (rankingSearch) rankingSearch.placeholder = rc[2];
    const rankingSearchButton = document.querySelector('#ranking-search-form button'); if (rankingSearchButton) rankingSearchButton.textContent = rc[3];
    const loadMore = document.querySelector('#load-more-ranking'); if (loadMore) loadMore.textContent = rc[4];
    const closeRanking = document.querySelector('#close-full-ranking'); if (closeRanking) closeRanking.setAttribute('aria-label', rc[5]);
    document.querySelectorAll('[data-gz]').forEach(node => { node.textContent = gz(node.dataset.gz); });
    if (typeof renderBlindSetup === 'function') renderBlindSetup();
    if (typeof renderEditorialSetup === 'function') renderEditorialSetup();
    if (typeof renderProfile === 'function' && typeof player !== 'undefined') renderProfile();
  }


  const blindTracksLegacy = [
    { artist: 'Gala', title: 'Freed From Desire' },
    { artist: 'Haddaway', title: 'What Is Love' },
    { artist: 'Corona', title: 'The Rhythm of the Night' },
    { artist: 'Eiffel 65', title: 'Blue (Da Ba Dee)' },
    { artist: 'Darude', title: 'Sandstorm' },
    { artist: 'Alice Deejay', title: 'Better Off Alone' },
    { artist: 'SNAP!', title: 'Rhythm Is a Dancer' },
    { artist: 'Technotronic', title: 'Pump Up the Jam' },
    { artist: 'Faithless', title: 'Insomnia' },
    { artist: 'Daft Punk', title: 'Around the World' },
    { artist: '2 Unlimited', title: 'No Limit' },
    { artist: 'La Bouche', title: 'Be My Lover' },
    { artist: 'Robert Miles', title: 'Children' },
    { artist: 'Sash!', title: 'Ecuador' },
    { artist: "Gigi D'Agostino", title: "L'Amour Toujours" },
    { artist: 'Cascada', title: 'Everytime We Touch' },
    { artist: 'Avicii', title: 'Levels' },
    { artist: 'Calvin Harris', title: 'Feel So Close' }
  ];
  const blindTracks = Array.isArray(window.TECHNORIZON_TRACKS) && window.TECHNORIZON_TRACKS.length >= 200
    ? window.TECHNORIZON_TRACKS
    : blindTracksLegacy.map((track, index) => ({ ...track, id: index + 1 }));

  const intoxQuestions = [
    { text: 'Daft Punk était un duo français.', answer: true, detail: 'Thomas Bangalter et Guy-Manuel de Homem-Christo formaient Daft Punk.' },
    { text: '« Freed From Desire » est interprété par Gala.', answer: true, detail: 'Gala a sorti ce classique dance dans les années 1990.' },
    { text: '« What Is Love » est un titre de Haddaway.', answer: true, detail: 'Le titre de Haddaway est devenu un incontournable de l’Eurodance.' },
    { text: '« Sandstorm » est interprété par David Guetta.', answer: false, detail: '« Sandstorm » est un titre du Finlandais Darude.' },
    { text: '« Blue (Da Ba Dee) » est un titre d’Eiffel 65.', answer: true, detail: 'Le groupe italien Eiffel 65 a signé ce tube mondial.' },
    { text: '« Rhythm Is a Dancer » est interprété par Faithless.', answer: false, detail: 'Ce titre est signé SNAP! ; Faithless est notamment connu pour « Insomnia ».' },
    { text: '« Pump Up the Jam » est sorti à la fin des années 1980.', answer: true, detail: 'Technotronic a sorti le titre en 1989.' },
    { text: '« Better Off Alone » est un titre d’Alice Deejay.', answer: true, detail: 'C’est l’un des classiques trance-pop de la fin des années 1990.' },
    { text: 'Robert Miles est l’artiste derrière « Children ».', answer: true, detail: '« Children » est son titre instrumental emblématique.' },
    { text: '« No Limit » est un titre de La Bouche.', answer: false, detail: '« No Limit » est signé 2 Unlimited.' }
  ];

  const quizQuestions = [
    { text: 'Qui interprète « What Is Love » ?', answers: ['Haddaway', 'Dr. Alban', 'Ice MC', 'Captain Hollywood'], correct: 0 },
    { text: 'Quel duo français a créé « Around the World » ?', answers: ['Justice', 'Daft Punk', 'Cassius', 'Air'], correct: 1 },
    { text: 'Quel titre est interprété par Gala ?', answers: ['Freed From Desire', 'Be My Lover', 'No Limit', 'Ecuador'], correct: 0 },
    { text: 'Qui est derrière « Sandstorm » ?', answers: ['Sash!', 'Darude', 'ATB', 'Robert Miles'], correct: 1 },
    { text: 'Quel groupe interprète « Blue (Da Ba Dee) » ?', answers: ['Eiffel 65', 'Aqua', 'Vengaboys', 'Scooter'], correct: 0 },
    { text: 'Quel artiste a sorti « Pump Up the Jam » ?', answers: ['Technotronic', 'SNAP!', '2 Unlimited', 'Culture Beat'], correct: 0 },
    { text: '« Better Off Alone » est un titre de…', answers: ['Cascada', 'Alice Deejay', 'Lasgo', 'Sylver'], correct: 1 },
    { text: 'Quel groupe est connu pour « Insomnia » ?', answers: ['Faithless', 'The Prodigy', 'Underworld', 'Orbital'], correct: 0 },
    { text: 'Qui interprète « The Rhythm of the Night » ?', answers: ['Corona', 'Gala', 'Whigfield', 'La Bouche'], correct: 0 },
    { text: 'Quel artiste est derrière « Levels » ?', answers: ['Avicii', 'Calvin Harris', 'Tiësto', 'Martin Garrix'], correct: 0 }
  ];

  const createHitIntoxBank = () => blindTracks.flatMap((track, index, tracks) => {
    const sameDecade = tracks.filter(item => decadeOf(item) === decadeOf(track) && item.id !== track.id);
    const wrongArtist = (sameDecade[(index + 7) % Math.max(1, sameDecade.length)] || tracks[(index + 17) % tracks.length]).artist;
    const wrongTitle = (sameDecade[(index + 13) % Math.max(1, sameDecade.length)] || tracks[(index + 29) % tracks.length]).title;
    const decade = decadeOf(track);
    const otherDecades = DECADES.filter(item => item !== 'all' && item !== decade);
    const wrongDecade = otherDecades[index % otherDecades.length];
    return [
      { id: `hit-artist-true-${track.id}`, decade, text: `« ${track.title} » est interprété par ${track.artist}.`, answer: true, detail: `Exact : « ${track.title} » est bien interprété par ${track.artist}.` },
      { id: `hit-artist-false-${track.id}`, decade, text: `« ${track.title} » est interprété par ${wrongArtist}.`, answer: false, detail: `Intox : « ${track.title} » est interprété par ${track.artist}.` },
      { id: `hit-title-false-${track.id}`, decade, text: `${track.artist} interprète « ${wrongTitle} ».`, answer: false, detail: `Intox : le titre retenu ici est « ${track.title} » de ${track.artist}.` },
      { id: `hit-decade-true-${track.id}`, decade, text: `Cette version de « ${track.title} » de ${track.artist} appartient aux ${decadeLabel(decade)}.`, answer: true, detail: `Exact : cette version est classée dans les ${decadeLabel(decade)}.` },
      { id: `hit-decade-false-${track.id}`, decade, text: `Cette version de « ${track.title} » de ${track.artist} appartient aux ${decadeLabel(wrongDecade)}.`, answer: false, detail: `Intox : cette version est classée dans les ${decadeLabel(decade)}.` }
    ];
  });

  const makeQuiz = (id, decade, text, correctAnswer, alternatives, detail) => {
    const answers = shuffle([correctAnswer, ...alternatives.filter(item => item !== correctAnswer).slice(0, 3)]);
    return { id, decade, text, answers, correct: answers.indexOf(correctAnswer), detail: detail || '' };
  };

  const createTechnoQuizBank = () => blindTracks.flatMap((track, index, tracks) => {
    const decade = decadeOf(track);
    const sameDecade = tracks.filter(item => decadeOf(item) === decade && item.id !== track.id);
    const artists = [...new Set(sameDecade.map(item => item.artist).filter(item => item !== track.artist))];
    const titles = [...new Set(sameDecade.map(item => item.title).filter(item => item !== track.title))];
    const otherDecades = DECADES.filter(item => item !== 'all' && item !== decade);
    const artistAlts = sample(artists, 3);
    const titleAlts = sample(titles, 3);
    const decadeAlts = sample(otherDecades, 3);
    const reverseTitleAlts = sample(titles.slice().reverse(), 3);
    return [
      makeQuiz(`quiz-artist-${track.id}`, decade, `Qui interprète « ${track.title} » ?`, track.artist, artistAlts, `« ${track.title} » est interprété par ${track.artist}, classique des ${decadeLabel(decade)} de la banque Technorizon.`),
      makeQuiz(`quiz-title-${track.id}`, decade, `Quel titre de ${track.artist} figure dans la sélection Technorizon ?`, track.title, titleAlts, `« ${track.title} » de ${track.artist} figure dans la sélection Technorizon des ${decadeLabel(decade)}.`),
      makeQuiz(`quiz-decade-${track.id}`, decade, `À quelle décennie appartient cette version de « ${track.title} » ?`, decadeLabel(decade), decadeAlts.map(decadeLabel), `Cette version de « ${track.title} » de ${track.artist} est classée dans les ${decadeLabel(decade)}.`),
      makeQuiz(`quiz-match-${track.id}`, decade, `Lequel de ces titres correspond à ${track.artist} ?`, track.title, reverseTitleAlts, `« ${track.title} » correspond bien à ${track.artist}.`)
    ];
  });

  const $ = selector => document.querySelector(selector);
  const shuffle = list => [...list].sort(() => Math.random() - 0.5);
  const sample = (list, count) => shuffle(list).slice(0, count);
  const DECADES = ['all', '80s', '90s', '2000s', '2010s', '2020s'];
  const decadeState = { blind: 'all', intox: 'all', quiz: 'all' };
  const decadeOf = track => track.decade || 'all';
  const tracksForDecade = decade => decade === 'all' ? blindTracks : blindTracks.filter(track => decadeOf(track) === decade);
  const questionsForDecade = (bank, decade) => decade === 'all' ? bank : bank.filter(question => question.decade === decade);
  const decadeLabel = decade => ({ all: 'Toutes époques', '80s': '80’s', '90s': '90’s', '2000s': '2000’s', '2010s': '2010’s', '2020s': '2020’s' }[decade] || decade);
  function setDecade(game, decade) {
    if (!DECADES.includes(decade)) return;
    decadeState[game] = decade;
    document.querySelectorAll(`[data-decade-game="${game}"] .decade-btn`).forEach(button => {
      const active = button.dataset.decade === decade;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.decade-picker').forEach(picker => picker.addEventListener('click', event => {
    const button = event.target.closest('.decade-btn');
    if (button && picker.dataset.decadeGame === 'blind' && button.dataset.decade !== 'all' && typeof blindSettings !== 'undefined' && blindSettings.pack !== 'all') {
      blindSettings.pack = 'all'; saveBlindSettings(); renderBlindSetup();
    }
    if (button) setDecade(picker.dataset.decadeGame, button.dataset.decade);
  }));
  const hitIntoxBank = createHitIntoxBank();
  const technoQuizBank = createTechnoQuizBank();
  // Chantier 6 : banque éditoriale relue (Hit ou Intox + TechnoQuiz).
  // Faits vérifiés le 26/12/2026 (sources dans LISEZ-MOI-CHANTIER-6.txt) ;
  // en cas de doute d'année (sortie locale vs internationale), la question
  // a été écartée ou ramenée à la décennie. Paroles : uniquement des
  // accroches très courtes, souvent le titre lui-même. Les questions
  // Technorizon/Jaya reposent sur les faits donnés par Freddy et la grille
  // des affiches d'émissions du site. Aucune anecdote inventée.
  // Format quiz : [niveau, décennie, catégorie, question, bonne réponse,
  //   [3 mauvaises réponses], explication, pochette optionnelle {artist,title}]
  const ED_QUIZ_RAW = [
    // ---- Facile ----
    ['facile','90s','Anecdote','Daft Punk, c’est…','Un duo français',['Un trio allemand','Un DJ solo suédois','Un groupe britannique'],'Daft Punk réunissait Thomas Bangalter et Guy-Manuel de Homem-Christo, duo français formé à Paris.'],
    ['facile','90s','Classique','Qui interprète « What Is Love » ?','Haddaway',['Dr. Alban','Ice MC','Captain Hollywood'],'« What Is Love » de Haddaway est un classique Eurodance de 1993.'],
    ['facile','90s','DJ / producteur','Qui est derrière « Sandstorm » ?','Darude',['Sash!','ATB','Robert Miles'],'« Sandstorm » est le titre instrumental du Finlandais Darude, sorti en Finlande en octobre 1999.'],
    ['facile','90s','Classique','Quel groupe interprète « Blue (Da Ba Dee) » ?','Eiffel 65',['Aqua','Vengaboys','Scooter'],'Eiffel 65 est le groupe italien derrière « Blue (Da Ba Dee) », phénomène dance de la fin des années 1990.'],
    ['facile','90s','Classique','Quel titre est interprété par Gala ?','Freed From Desire',['Be My Lover','No Limit','Ecuador'],'« Freed From Desire » est le classique dance de Gala, dans les années 1990.'],
    ['facile','80s','Année de sortie','En quelle année est sorti « Pump Up the Jam » de Technotronic ?','1989',['1995','2001','2011'],'« Pump Up the Jam » de Technotronic, projet belge, est sorti en 1989.'],
    ['facile','90s','Classique','« Rhythm Is a Dancer » est signé…','SNAP!',['Faithless','2 Unlimited','Culture Beat'],'« Rhythm Is a Dancer » de SNAP! est sorti en 1992.'],
    ['facile','2010s','Année de sortie','« Levels » d’Avicii est sorti en…','2011',['2005','2015','2020'],'« Levels » du DJ suédois Avicii est sorti en single en 2011.'],
    ['facile','2010s','DJ / producteur','Qui a sorti « Animals » en 2013 ?','Martin Garrix',['Tiësto','Hardwell','Afrojack'],'Le Néerlandais Martin Garrix s’est fait connaître mondialement avec « Animals » en 2013.'],
    ['facile','all','Technorizon','Quel est le slogan de Technorizon.fr ?','La musique sans frontières',['La dance en continu','Le son des clubs','100 % hits'],'Le slogan de Technorizon.fr est « La musique sans frontières ».'],
    ['facile','all','Jaya & The Brain','Qui est Jaya sur Technorizon.fr ?','L’animatrice IA autonome de la radio',['La mascotte du site','Une DJ invitée le samedi','La voix des publicités'],'Jaya est l’animatrice IA autonome de Technorizon.fr, présentée par Freddy comme la seule de ce type en France.'],
    ['facile','all','Émissions Technorizon','Le Technoroscope, c’est…','L’horoscope version Technorizon',['La météo du week-end','Le classement des titres','L’émission du samedi soir'],'Le Technoroscope est l’horoscope de Technorizon, diffusé tous les jours à 7 h 15 et 8 h 15.'],
    ['facile','all','Émissions Technorizon','Back In Time 90’s, c’est quel jour ?','Le mardi, de 18 h à 20 h',['Le lundi, de 18 h à 20 h','Le vendredi, de 20 h à minuit','Le dimanche, de 17 h à 20 h'],'Back In Time décline les décennies en semaine de 18 h à 20 h : 80’s le lundi, 90’s le mardi, 2000’s le mercredi, 2010’s le jeudi, 2020’s le vendredi.'],
    ['facile','all','Émissions Technorizon','Technorizon Club est diffusé…','Le jeudi et le vendredi, de 20 h à minuit',['Le samedi, de 14 h à 17 h','Tous les jours à 7 h 15','Le dimanche, de 17 h à 20 h'],'Technorizon Club occupe les soirées du jeudi et du vendredi, de 20 h à minuit.'],
    ['facile','all','Émissions Technorizon','Technorizon Furax, c’est…','Le samedi, de 20 h à minuit',['Le mardi, de 18 h à 20 h','Le jeudi, de 20 h à minuit','Le dimanche matin'],'Technorizon Furax met le feu le samedi soir, de 20 h à minuit.'],
    ['facile','all','Technorizon','Sur quelle fréquence FM les émissions spéciales de Freddy sont-elles diffusées ?','Horizon FM 100.9',['Horizon FM 98.5','Horizon FM 102.3','Horizon FM 106.7'],'Les émissions FM de Freddy sont diffusées sur Horizon FM 100.9, deux vendredis par mois de 20 h à 23 h.'],
    ['facile','90s','Paroles à compléter','Complète l’accroche : « What is ___ ? »','Love',['Life','Time','Night'],'L’accroche culte de Haddaway demande « What is love ? », c’est aussi le titre du morceau.'],
    ['facile','90s','Paroles à compléter','Complète le titre de Gala : « Freed From ___ »','Desire',['Fever','Dancing','Tonight'],'Le titre complet est « Freed From Desire ».'],
    ['facile','90s','Paroles à compléter','Complète le titre de La Bouche : « Be My ___ »','Lover',['Dancer','Baby','Angel'],'Le titre complet est « Be My Lover », classique Eurodance de La Bouche.'],
    ['facile','90s','Pochette floutée','Cette pochette floutée, c’est quel titre ?','What Is Love',['Rhythm Is a Dancer','No Limit','Be My Lover'],'C’était la pochette de « What Is Love » de Haddaway.',{artist:'Haddaway',title:'What Is Love'}],
    ['facile','2010s','Pochette floutée','Cette pochette floutée, c’est quel titre ?','Levels',['Animals','Titanium','Feel So Close'],'C’était la pochette de « Levels » d’Avicii, sorti en 2011.',{artist:'Avicii',title:'Levels'}],
    ['facile','all','Remettre dans l’ordre','Quel est le bon ordre chronologique ?','Pump Up the Jam → Rhythm Is a Dancer → What Is Love → Levels',['What Is Love → Pump Up the Jam → Levels → Rhythm Is a Dancer','Levels → What Is Love → Rhythm Is a Dancer → Pump Up the Jam','Rhythm Is a Dancer → Pump Up the Jam → What Is Love → Levels'],'Ordre : « Pump Up the Jam » (1989), « Rhythm Is a Dancer » (1992), « What Is Love » (1993), « Levels » (2011).'],
    ['facile','2010s','DJ / producteur','Martin Garrix est un DJ…','Néerlandais',['Suédois','Français','Allemand'],'Martin Garrix, de son vrai nom Martijn Garritsen, est néerlandais.'],
    ['facile','2010s','Anecdote','Swedish House Mafia vient de quel pays ?','La Suède',['La Norvège','Le Danemark','La Finlande'],'Swedish House Mafia est le trio suédois d’Axwell, Sebastian Ingrosso et Steve Angello.'],
    // ---- Club ----
    ['club','90s','DJ / producteur','Dans Stardust, quel membre vient de Daft Punk ?','Thomas Bangalter',['Guy-Manuel de Homem-Christo','Alan Braxe','Benjamin Diamond'],'Stardust réunissait Thomas Bangalter (Daft Punk), le DJ Alan Braxe et le chanteur Benjamin Diamond.'],
    ['club','2000s','Anecdote','« Lady (Hear Me Tonight) » de Modjo sample quel titre de Chic ?','Soup for One',['Le Freak','Good Times','I Want Your Love'],'« Lady » de Modjo, sorti en 2000, est construit sur un sample de « Soup for One » de Chic.'],
    ['club','90s','Anecdote','« Music Sounds Better with You » sample « Fate » de…','Chaka Khan',['Donna Summer','Diana Ross','Gloria Gaynor'],'Le titre de Stardust (1998) sample un riff de guitare de « Fate » de Chaka Khan, sorti en 1981.'],
    ['club','90s','Année de sortie','« Insomnia » de Faithless est sorti en…','1995',['1990','1999','2004'],'« Insomnia » du groupe britannique Faithless est sorti en single en novembre 1995.'],
    ['club','90s','DJ / producteur','Qui assure la voix parlée de Faithless sur « Insomnia » ?','Maxi Jazz',['Rollo Armstrong','Sister Bliss','Jamie Catto'],'Maxi Jazz est la voix de Faithless ; Rollo Armstrong et Sister Bliss produisent et composent avec lui.'],
    ['club','2000s','Anecdote','Qui chante sur « One More Time » de Daft Punk ?','Romanthony',['Benjamin Diamond','Pharrell Williams','Julian Casablancas'],'« One More Time », premier single de l’album Discovery, est interprété par le chanteur américain Romanthony.'],
    ['club','2000s','Année de sortie','L’album « Discovery » de Daft Punk est sorti en…','2001',['1997','2005','2013'],'Discovery, deuxième album de Daft Punk, est sorti le 12 mars 2001 ; Homework date de 1997.'],
    ['club','2010s','Anecdote','Qui chante sur « Don’t You Worry Child » de Swedish House Mafia ?','John Martin',['Avicii','John Newman','Sam Smith'],'La voix de « Don’t You Worry Child » (2012) est celle du chanteur suédois John Martin.'],
    ['club','2010s','DJ / producteur','Quels sont les trois membres de Swedish House Mafia ?','Axwell, Sebastian Ingrosso, Steve Angello',['Axwell, Alesso, Avicii','Ingrosso, Garrix, Tiësto','Angello, Guetta, Solveig'],'Le trio suédois réunit Axwell, Sebastian Ingrosso et Steve Angello.'],
    ['club','2010s','DJ / producteur','Armin van Buuren anime depuis 2001 l’émission radio…','A State of Trance',['Club Life','Global DJ Broadcast','Trance Around the World'],'Le Néerlandais Armin van Buuren anime A State of Trance depuis mars 2001.'],
    ['club','2010s','DJ / producteur','Le vrai nom de Martin Garrix est…','Martijn Garritsen',['Tijs Verwest','Tim Bergling','Nick van de Wall'],'Martin Garrix s’appelle Martijn Garritsen ; Tijs Verwest, c’est Tiësto.'],
    ['club','90s','DJ / producteur','Darude vient de quel pays ?','La Finlande',['La Suède','L’Allemagne','Les Pays-Bas'],'Darude est le producteur finlandais Ville Virtanen.'],
    ['club','90s','Anecdote','Eiffel 65 vient de quel pays ?','L’Italie',['La France','L’Espagne','L’Allemagne'],'Eiffel 65 est un groupe italien, formé de Gabry Ponte, Jeffrey Jey et Maurizio Lobina.'],
    ['club','90s','Anecdote','Alice Deejay, derrière « Better Off Alone », c’était…','Un projet studio néerlandais, incarné par Judith Pronk',['Une DJ solo britannique','Un duo français','Une chanteuse allemande'],'Alice Deejay était un projet studio néerlandais, dont la chanteuse Judith Pronk était le visage.'],
    ['club','all','Remettre dans l’ordre','Quel est le bon ordre chronologique ?','Insomnia → Music Sounds Better with You → Lady → Levels',['Lady → Insomnia → Levels → Music Sounds Better with You','Music Sounds Better with You → Insomnia → Lady → Levels','Levels → Lady → Music Sounds Better with You → Insomnia'],'Ordre : « Insomnia » (1995), « Music Sounds Better with You » (1998), « Lady » (2000), « Levels » (2011).'],
    ['club','all','Remettre dans l’ordre','Quel est le bon ordre chronologique ?','Rhythm Is a Dancer → What Is Love → Insomnia → Sandstorm',['What Is Love → Rhythm Is a Dancer → Sandstorm → Insomnia','Sandstorm → Insomnia → What Is Love → Rhythm Is a Dancer','Insomnia → Sandstorm → Rhythm Is a Dancer → What Is Love'],'Ordre : « Rhythm Is a Dancer » (1992), « What Is Love » (1993), « Insomnia » (1995), « Sandstorm » (1999).'],
    ['club','2010s','Année de sortie','« Animals » de Martin Garrix est sorti en…','2013',['2011','2016','2019'],'« Animals » est sorti en juin 2013 et a propulsé Martin Garrix, alors adolescent.'],
    ['club','all','Émissions Technorizon','Back In Time 80’s, c’est quel jour ?','Le lundi, de 18 h à 20 h',['Le mardi, de 18 h à 20 h','Le samedi, de 14 h à 17 h','Le dimanche, de 17 h à 20 h'],'La semaine Back In Time commence le lundi avec les 80’s, de 18 h à 20 h.'],
    ['club','all','Émissions Technorizon','Back In Time 2000’s, c’est quel jour ?','Le mercredi, de 18 h à 20 h',['Le lundi, de 18 h à 20 h','Le jeudi, de 20 h à minuit','Le vendredi, de 18 h à 20 h'],'Le mercredi de 18 h à 20 h, place aux 2000’s dans Back In Time.'],
    ['club','all','Émissions Technorizon','Le Technoroscope passe à quelles heures ?','7 h 15 et 8 h 15, tous les jours',['7 h et 9 h, en semaine','12 h 30 et 18 h 30','20 h, le jeudi et le vendredi'],'Le Technoroscope est diffusé tous les jours à 7 h 15 et 8 h 15.'],
    ['club','all','Jaya & The Brain','The Brain, sur Technorizon, c’est…','Le cerveau artificiel créé pour Jaya',['Le nom du studio','Le logiciel de programmation','Le surnom du DJ résident'],'The Brain est le cerveau artificiel que Freddy a créé pour Jaya, nourri de l’ADN de ses interventions en direct.'],
    ['club','90s','Pochette floutée','Cette pochette floutée, c’est quel titre ?','Sandstorm',['Blue (Da Ba Dee)','Better Off Alone','Insomnia'],'C’était la pochette de « Sandstorm » de Darude.',{artist:'Darude',title:'Sandstorm'}],
    ['club','90s','Paroles à compléter','Complète l’accroche : « I’m ___ (Da Ba Dee) »','Blue',['Free','Yours','Alive'],'L’accroche d’Eiffel 65 est « I’m blue », comme le titre « Blue (Da Ba Dee) ».'],
    ['club','90s','Année de sortie','« Rhythm Is a Dancer » de SNAP! est sorti en…','1992',['1989','1996','2000'],'« Rhythm Is a Dancer » de SNAP! est sorti en 1992.'],
    // ---- Expert ----
    ['expert','90s','Anecdote','Stardust s’est formé pour une prestation dans quel club parisien ?','Le Rex Club',['Le Palace','Les Bains','Le Queen'],'Stardust s’est formé pour une représentation au Rex Club à Paris, en décembre 1997.'],
    ['expert','90s','Anecdote','Combien de titres Stardust a-t-il sortis ?','Un seul : Music Sounds Better with You',['Deux albums','Trois singles','Un album et deux singles'],'« Music Sounds Better with You » (1998) est l’unique chanson de Stardust.'],
    ['expert','2000s','DJ / producteur','Quels sont les deux membres de Modjo ?','Romain Tranchart et Yann Destagnol',['Thomas Bangalter et Alan Braxe','Guy-Manuel de Homem-Christo et Benjamin Diamond','Bob Sinclar et Martin Solveig'],'Modjo réunissait Romain Tranchart et le chanteur Yann Destagnol.'],
    ['expert','2010s','Anecdote','En quelle année Daft Punk a-t-il annoncé sa séparation ?','2021',['2013','2017','2024'],'Daft Punk a annoncé sa séparation le 22 février 2021, après vingt-huit ans de carrière.'],
    ['expert','90s','Année de sortie','Le premier album de Daft Punk, « Homework », est sorti en…','1997',['1993','2001','2005'],'Homework est sorti en 1997, avec notamment « Da Funk » et « Around the World » ; Discovery a suivi en 2001.'],
    ['expert','90s','DJ / producteur','Qui a composé « Insomnia » de Faithless ?','Sister Bliss, Maxi Jazz et Rollo Armstrong',['Maxi Jazz seul','Rollo Armstrong seul','Sister Bliss et Jamie Catto'],'« Insomnia » a été composé par Sister Bliss, Maxi Jazz et Rollo Armstrong.'],
    ['expert','90s','Anecdote','« Insomnia » est extrait de quel album de Faithless ?','Reverence',['Sunday 8PM','Outrospective','No Roots'],'« Insomnia » figure sur Reverence, le premier album de Faithless.'],
    ['expert','90s','DJ / producteur','Quels sont les trois membres d’Eiffel 65 ?','Gabry Ponte, Jeffrey Jey, Maurizio Lobina',['Gabry Ponte, Alan Braxe, Benjamin Diamond','Jeffrey Jey, Romain Tranchart, Yann Destagnol','Maurizio Lobina, Thomas Bangalter, Guy-Manuel de Homem-Christo'],'Le trio italien Eiffel 65 réunit Gabry Ponte, Jeffrey Jey et Maurizio Lobina.'],
    ['expert','2010s','Anecdote','« Don’t You Worry Child » était…','Le dernier single de Swedish House Mafia avant sa séparation',['Le premier single du trio','Un titre de l’album Paradise Again','Une reprise d’Avicii'],'Sorti en 2012, « Don’t You Worry Child » a été le dernier single du trio avant sa séparation début 2013.'],
    ['expert','2000s','Anecdote','Tiësto a joué en direct lors de quel événement en 2004 ?','La cérémonie d’ouverture des Jeux olympiques d’Athènes',['La Coupe du monde de football','L’Eurovision','Les Jeux olympiques de Paris'],'Le Néerlandais Tiësto a mixé lors de la cérémonie d’ouverture des Jeux olympiques d’Athènes en 2004.'],
    ['expert','2010s','Anecdote','Qu’est-ce qui a donné envie à Martin Garrix de devenir DJ ?','Voir Tiësto aux Jeux olympiques d’Athènes en 2004, à 8 ans',['Un concert de David Guetta à Paris','Le film « Human Traffic »','Une platine offerte par son école'],'À 8 ans, Martin Garrix a vu son compatriote Tiësto jouer aux Jeux olympiques d’Athènes en 2004.'],
    ['expert','all','Remettre dans l’ordre','Quel est le bon ordre chronologique ?','Pump Up the Jam → Insomnia → Music Sounds Better with You → Discovery',['Insomnia → Pump Up the Jam → Discovery → Music Sounds Better with You','Music Sounds Better with You → Insomnia → Pump Up the Jam → Discovery','Discovery → Music Sounds Better with You → Insomnia → Pump Up the Jam'],'Ordre : « Pump Up the Jam » (1989), « Insomnia » (1995), « Music Sounds Better with You » (1998), l’album Discovery (2001).'],
    ['expert','all','Remettre dans l’ordre','Quel titre est le plus ancien des quatre ?','Sandstorm',['Lady (Hear Me Tonight)','Levels','Animals'],'« Sandstorm » date de 1999, avant « Lady » (2000), « Levels » (2011) et « Animals » (2013).'],
    ['expert','2010s','Année de sortie','« Don’t You Worry Child » est sorti en…','2012',['2010','2014','2018'],'« Don’t You Worry Child » de Swedish House Mafia avec John Martin est sorti en septembre 2012.'],
    ['expert','90s','Année de sortie','« Music Sounds Better with You » est sorti en…','1998',['1995','2000','2003'],'L’unique titre de Stardust est sorti le 20 juillet 1998.'],
    ['expert','all','Émissions Technorizon','Les émissions FM de Freddy sur Horizon FM 100.9, c’est…','Deux vendredis par mois, de 20 h à 23 h',['Tous les vendredis, de 20 h à minuit','Deux samedis par mois, de 14 h à 17 h','Tous les jours à 18 h'],'Les émissions spéciales FM ont lieu deux vendredis par mois, de 20 h à 23 h, sur Horizon FM 100.9.'],
    ['expert','all','Émissions Technorizon','Back In Time Mix, c’est quand ?','Le dimanche, de 17 h à 20 h',['Le samedi, de 20 h à minuit','Le lundi, de 18 h à 20 h','Le vendredi, de 20 h à 23 h'],'Back In Time Mix clôt la semaine le dimanche, de 17 h à 20 h.'],
    ['expert','all','Émissions Technorizon','Technorizon Anthologie, c’est quand ?','Le samedi, de 14 h à 17 h',['Le samedi, de 20 h à minuit','Le dimanche, de 17 h à 20 h','Le mercredi, de 18 h à 20 h'],'Technorizon Anthologie occupe le samedi après-midi, de 14 h à 17 h, avant Furax le soir.'],
    ['expert','all','Jaya & The Brain','Comment Technorizon présente-t-elle Jaya ?','Comme la seule animatrice IA autonome de France',['Comme la première DJ robot d’Europe','Comme une voix de synthèse de secours','Comme l’assistante du DJ résident'],'Freddy présente Jaya comme la seule animatrice IA « autonome » de France, avec des interventions spontanées.'],
    ['expert','all','Jaya & The Brain','Qui a créé The Brain, le cerveau artificiel de Jaya ?','Freddy, le fondateur de Technorizon',['Une start-up parisienne','Le DJ résident','Un auditeur de la radio'],'The Brain a été créé par Freddy pour Jaya, nourri de l’ADN de ses interventions en direct.'],
    ['expert','90s','Pochette floutée','Cette pochette floutée, c’est quel titre ?','Insomnia',['Sandstorm','Children','Ecuador'],'C’était la pochette d’« Insomnia » de Faithless, sorti en 1995.',{artist:'Faithless',title:'Insomnia'}],
    ['expert','90s','Paroles à compléter','Complète l’accroche d’Alice Deejay : « Do you think you’re better off ___ ? »','Alone',['Dancing','Tonight','Free'],'L’accroche demande « Do you think you’re better off alone ? », comme le titre « Better Off Alone ».'],
    ['expert','90s','DJ / producteur','Le vrai nom de Tiësto est…','Tijs Verwest',['Martijn Garritsen','Armin van Buuren','Nick van de Wall'],'Tiësto s’appelle Tijs Verwest et vient de Breda, aux Pays-Bas.'],
    ['expert','2000s','Anecdote','« One More Time » est le premier single de quel album ?','Discovery',['Homework','Human After All','Random Access Memories'],'« One More Time », sorti en single en novembre 2000, ouvre l’ère Discovery (2001).']
    ,['facile','80s','Année de sortie','En quelle année est sorti « Ride on Time » de Black Box ?','1989',['1985','1993','1997'],'« Ride on Time » est sorti en single en juillet 1989.'],
    ['facile','2020s','Année de sortie','En quelle année est sorti « Prada » de cassö, RAYE et D-Block Europe ?','2023',['2020','2021','2025'],'« Prada » est sorti en single le 11 août 2023.'],
    ['club','80s','Anecdote','Black Box, le groupe de « Ride on Time », vient de quel pays ?','Italie',['France','Belgique','Suède'],'Black Box est un groupe house italien.'],
    ['club','2020s','Année de sortie','En quelle année est sorti « B.O.T.A. (Baddest of Them All) » d’Eliza Rose et Interplanetary Criminal ?','2022',['2019','2024','2016'],'« B.O.T.A. » est d’abord sorti le 15 juin 2022 sur le label d’Eliza Rose.'],
    ['expert','80s','Anecdote','La première version de « Ride on Time » samplait la voix de quelle chanteuse ?','Loleatta Holloway',['Martha Wash','Donna Summer','Chaka Khan'],'Le sample venait de « Love Sensation » de Loleatta Holloway ; une nouvelle voix a ensuite été enregistrée après le conflit de droits.'],
    ['expert','2020s','Anecdote','« Prada » de cassö est né d’un remix de quel titre de D-Block Europe et RAYE ?','Ferrari Horses',['Prada Shoes','Ferrari Red','London Horses'],'cassö a remixé « Ferrari Horses », avant la sortie officielle sous le titre « Prada » en 2023.']
  ];
  // Format intox : [niveau, décennie, catégorie, affirmation, vrai?, explication]
  const ED_INTOX_RAW = [
    // ---- Facile ----
    ['facile','90s','Anecdote','Daft Punk était un duo français.',true,'Thomas Bangalter et Guy-Manuel de Homem-Christo formaient Daft Punk, duo formé à Paris.'],
    ['facile','90s','Classique','« Sandstorm » est interprété par David Guetta.',false,'« Sandstorm » est un titre du Finlandais Darude.'],
    ['facile','90s','Classique','« Blue (Da Ba Dee) » est un titre d’Eiffel 65.',true,'Le groupe italien Eiffel 65 a signé ce tube dance de la fin des années 1990.'],
    ['facile','90s','Classique','« Rhythm Is a Dancer » est interprété par Faithless.',false,'Ce titre est signé SNAP! ; Faithless est notamment connu pour « Insomnia ».'],
    ['facile','80s','Année de sortie','« Pump Up the Jam » est sorti au début des années 1990.',false,'Technotronic a sorti « Pump Up the Jam » en 1989.'],
    ['facile','90s','Classique','« No Limit » est un titre de La Bouche.',false,'« No Limit » est signé 2 Unlimited ; La Bouche, c’est « Be My Lover ».'],
    ['facile','2010s','DJ / producteur','Avicii était un DJ suédois.',true,'Avicii, auteur de « Levels » (2011), était suédois.'],
    ['facile','all','Technorizon','Le slogan de Technorizon.fr est « La musique sans frontières ».',true,'C’est bien le slogan de la radio, affiché sur le site et les visuels.'],
    ['facile','all','Jaya & The Brain','Jaya est une animatrice IA autonome.',true,'Jaya intervient de façon autonome et spontanée à l’antenne de Technorizon.fr.'],
    ['facile','all','Émissions Technorizon','Technorizon Furax passe le samedi soir.',true,'Technorizon Furax est diffusé le samedi de 20 h à minuit.'],
    ['facile','all','Émissions Technorizon','Le Technoroscope est l’émission du samedi soir.',false,'Le Technoroscope est l’horoscope de Technorizon, tous les jours à 7 h 15 et 8 h 15.'],
    ['facile','all','Technorizon','Les émissions FM de Freddy passent sur Horizon FM 100.9.',true,'Elles ont lieu deux vendredis par mois, de 20 h à 23 h, sur Horizon FM 100.9.'],
    ['facile','90s','Classique','« What Is Love » est un titre de Haddaway.',true,'Le titre de Haddaway, sorti en 1993, est un incontournable de l’Eurodance.'],
    ['facile','90s','Classique','« Freed From Desire » est interprété par Corona.',false,'« Freed From Desire » est interprété par Gala ; Corona, c’est « The Rhythm of the Night ».'],
    ['facile','2010s','Année de sortie','« Animals » de Martin Garrix est sorti en 2016.',false,'« Animals » est sorti en juin 2013.'],
    ['facile','all','Émissions Technorizon','Back In Time 90’s passe le lundi soir.',false,'Le lundi, c’est Back In Time 80’s ; les 90’s, c’est le mardi, de 18 h à 20 h.'],
    ['facile','all','Émissions Technorizon','Technorizon Club passe le jeudi et le vendredi soir.',true,'Technorizon Club occupe le jeudi et le vendredi, de 20 h à minuit.'],
    ['facile','90s','Paroles à compléter','Dans « What Is Love », Haddaway demande ce qu’est l’amour.',true,'L’accroche « What is love ? » est devenue culte.'],
    ['facile','2010s','Anecdote','Swedish House Mafia est un duo suédois.',false,'Axwell, Sebastian Ingrosso et Steve Angello forment le trio suédois.'],
    ['facile','90s','Classique','« Children » est un titre de Faithless.',false,'« Children » est son titre instrumental emblématique des années 1990.'],
    // ---- Club ----
    ['club','90s','DJ / producteur','Thomas Bangalter faisait partie de Stardust.',true,'Stardust réunissait Thomas Bangalter, Alan Braxe et Benjamin Diamond.'],
    ['club','2000s','Anecdote','« Lady » de Modjo sample un titre de Daft Punk.',false,'« Lady (Hear Me Tonight) », sorti en 2000, est construit sur ce sample de Chic.'],
    ['club','90s','Anecdote','« Music Sounds Better with You » sample un titre de Donna Summer.',false,'Le sample vient de « Fate » de Chaka Khan, sorti en 1981.'],
    ['club','90s','Année de sortie','« Insomnia » de Faithless est sorti en 1999.',false,'« Insomnia » est sorti en single en novembre 1995.'],
    ['club','90s','DJ / producteur','Maxi Jazz était la voix de Faithless.',true,'Maxi Jazz assurait la voix, avec Rollo Armstrong et Sister Bliss à la production.'],
    ['club','2000s','Anecdote','C’est Pharrell Williams qui chante sur « One More Time ».',false,'La voix de « One More Time » est celle de Romanthony.'],
    ['club','2000s','Année de sortie','L’album « Discovery » de Daft Punk est sorti en 1997.',false,'Discovery est sorti le 12 mars 2001.'],
    ['club','2010s','Anecdote','John Martin chante sur « Don’t You Worry Child ».',true,'Le chanteur suédois John Martin assure la voix de ce titre de 2012.'],
    ['club','2010s','DJ / producteur','Armin van Buuren anime A State of Trance depuis 2011.',false,'Son émission radio hebdomadaire a débuté en mars 2001.'],
    ['club','2010s','DJ / producteur','Le vrai nom de Martin Garrix est Tijs Verwest.',false,'Martin Garrix s’appelle Martijn Garritsen ; Tijs Verwest, c’est Tiësto.'],
    ['club','90s','DJ / producteur','Darude est un producteur allemand.',false,'Darude, de son vrai nom Ville Virtanen, est finlandais.'],
    ['club','90s','Anecdote','Eiffel 65 est un groupe italien.',true,'Gabry Ponte, Jeffrey Jey et Maurizio Lobina forment le trio italien.'],
    ['club','90s','Anecdote','Alice Deejay était une DJ solo britannique.',false,'C’était un projet studio néerlandais, incarné par la chanteuse Judith Pronk.'],
    ['club','all','Remettre dans l’ordre','« Insomnia » est sorti avant « Music Sounds Better with You ».',true,'« Insomnia » date de 1995, le titre de Stardust de 1998.'],
    ['club','all','Émissions Technorizon','Back In Time 2000’s passe le mercredi de 18 h à 20 h.',true,'La semaine Back In Time : 80’s lundi, 90’s mardi, 2000’s mercredi, 2010’s jeudi, 2020’s vendredi.'],
    ['club','all','Émissions Technorizon','Le Technoroscope passe à 9 h 15 et 10 h 15.',false,'L’horoscope de Technorizon est diffusé tous les jours à ces deux horaires.'],
    ['club','all','Jaya & The Brain','The Brain est le cerveau artificiel créé pour Jaya.',true,'Freddy l’a créé pour Jaya, nourri de l’ADN de ses interventions en direct.'],
    ['club','90s','Année de sortie','« Rhythm Is a Dancer » est sorti en 1988.',false,'Le titre de SNAP! est sorti en 1992.'],
    ['club','2010s','Année de sortie','« Levels » d’Avicii est sorti en 2015.',false,'« Levels » est sorti en single en 2011.'],
    ['club','90s','Paroles à compléter','Dans « Blue (Da Ba Dee) », l’accroche dit « I’m blue ».',true,'C’est l’accroche culte d’Eiffel 65, reprise dans le titre.'],
    // ---- Expert ----
    ['expert','90s','Anecdote','Stardust s’est formé pour une prestation au Rex Club à Paris.',true,'Le trio s’est formé pour une représentation au Rex Club, en décembre 1997.'],
    ['expert','90s','Anecdote','Stardust a sorti trois albums studio.',false,'Stardust n’a sorti qu’une seule chanson : « Music Sounds Better with You » (1998).'],
    ['expert','2000s','DJ / producteur','Modjo réunissait Romain Tranchart et Yann Destagnol.',true,'Ce sont les deux membres du duo français derrière « Lady ».'],
    ['expert','2010s','Anecdote','Daft Punk a annoncé sa séparation en 2016.',false,'L’annonce date du 22 février 2021.'],
    ['expert','90s','Année de sortie','« Homework », premier album de Daft Punk, est sorti en 2001.',false,'Homework est sorti en 1997 ; 2001, c’est Discovery.'],
    ['expert','90s','Anecdote','« Insomnia » figure sur l’album « Reverence » de Faithless.',true,'C’est le premier album du groupe britannique.'],
    ['expert','2010s','Anecdote','« Don’t You Worry Child » a été le dernier single de Swedish House Mafia avant sa séparation.',true,'Sorti en 2012, il a précédé la séparation du trio début 2013.'],
    ['expert','2000s','Anecdote','Tiësto a mixé à la cérémonie d’ouverture des Jeux olympiques d’Athènes en 2004.',true,'Le DJ néerlandais y a joué en direct, une première pour un DJ à ce niveau.'],
    ['expert','2010s','Anecdote','Martin Garrix a eu envie de devenir DJ après avoir vu Tiësto aux Jeux olympiques.',true,'Il avait 8 ans lors de la cérémonie d’Athènes en 2004.'],
    ['expert','all','Remettre dans l’ordre','« Sandstorm » est plus ancien que « Lady » de Modjo.',true,'« Sandstorm » date de 1999, « Lady » de 2000.'],
    ['expert','2010s','Année de sortie','« Don’t You Worry Child » est sorti en 2008.',false,'Le single est sorti en septembre 2012.'],
    ['expert','90s','Année de sortie','« Music Sounds Better with You » est sorti en 2003.',false,'L’unique titre de Stardust est sorti le 20 juillet 1998.'],
    ['expert','all','Émissions Technorizon','Les émissions FM de Freddy ont lieu tous les vendredis.',false,'Elles ont lieu deux vendredis par mois, de 20 h à 23 h, sur Horizon FM 100.9.'],
    ['expert','all','Émissions Technorizon','Back In Time Mix passe le dimanche de 17 h à 20 h.',true,'C’est le rendez-vous du dimanche après-midi sur Technorizon.fr.'],
    ['expert','all','Émissions Technorizon','Technorizon Anthologie passe le samedi de 14 h à 17 h.',true,'Elle précède Technorizon Furax, le samedi de 20 h à minuit.'],
    ['expert','all','Jaya & The Brain','Freddy présente Jaya comme la seule animatrice IA autonome de France.',true,'C’est ainsi qu’il présente Jaya, aux interventions autonomes et spontanées.'],
    ['expert','all','Jaya & The Brain','The Brain a été créé par une start-up parisienne.',false,'The Brain a été créé par Freddy, le fondateur de Technorizon, pour Jaya.'],
    ['expert','90s','DJ / producteur','Le vrai nom de Tiësto est Tijs Verwest.',true,'Le DJ néerlandais Tiësto s’appelle Tijs Verwest.'],
    ['expert','2000s','Anecdote','« One More Time » est le premier single extrait de « Discovery ».',true,'Il est sorti en single en novembre 2000, avant l’album en 2001.'],
    ['expert','90s','DJ / producteur','Gabry Ponte n’a jamais fait partie d’Eiffel 65.',false,'Avec Jeffrey Jey et Maurizio Lobina, il formait le trio italien.']
    ,['facile','80s','Année de sortie','« Ride on Time » de Black Box est sorti en 1989.',true,'Le single est sorti en juillet 1989.'],
    ['facile','2020s','Année de sortie','« Prada » de cassö, RAYE et D-Block Europe est sorti en 2020.',false,'Le single est sorti le 11 août 2023.'],
    ['club','80s','Anecdote','Black Box est un groupe français.',false,'Black Box est un groupe house italien.'],
    ['club','2020s','Année de sortie','« B.O.T.A. » d’Eliza Rose et Interplanetary Criminal est sorti en 2019.',false,'« B.O.T.A. » est sorti en 2022.'],
    ['expert','80s','Anecdote','La voix samplée dans la première version de « Ride on Time » était celle de Loleatta Holloway.',true,'Le sample venait de « Love Sensation » ; après le conflit de droits, Heather Small a réenregistré la voix.'],
    ['expert','2020s','Anecdote','« Prada » est né d’un remix de « Ferrari Horses ».',true,'cassö a d’abord remixé « Ferrari Horses » de D-Block Europe et RAYE, avant la sortie officielle en 2023.']
  ];
  const ED_LEVELS = {
    facile: { points: 75, seconds: 15, editorial: 3, labelFr: 'Facile', labelEn: 'Easy' },
    club: { points: 90, seconds: 10, editorial: 4, labelFr: 'Club', labelEn: 'Club' },
    expert: { points: 110, seconds: 7, editorial: 5, labelFr: 'Expert', labelEn: 'Expert' }
  };
  const ED_COPY = {
    fr: { level:'Niveau', note:'Questions éditoriales relues par Jaya : anecdotes, années, ordre chronologique, émissions Technorizon. Facile 75 pts · Club 90 pts · Expert 110 pts.', explain:'💡 Le saviez-vous ?', coverLoading:'Pochette floutée…', coverHint:'Pochette indisponible, indice : artiste {artist}', timeUp:'Temps écoulé !' },
    en: { level:'Level', note:'Editorial questions reviewed by Jaya: anecdotes, years, chronology, Technorizon shows. Easy 75 pts · Club 90 pts · Expert 110 pts.', explain:'💡 Did you know?', coverLoading:'Blurred cover…', coverHint:'Cover unavailable, hint: artist {artist}', timeUp:'Time up!' }
  };
  const ed = key => (ED_COPY[lang] || ED_COPY.en)[key] || key;
  const edLevelLabel = level => (lang === 'fr' ? ED_LEVELS[level].labelFr : ED_LEVELS[level].labelEn);
  const editorialSettings = (() => {
    const fallback = { intox: 'facile', quiz: 'facile' };
    try {
      const saved = JSON.parse(localStorage.getItem('technorizon-editorial-settings-v1') || '{}');
      return { intox: ED_LEVELS[saved.intox] ? saved.intox : fallback.intox, quiz: ED_LEVELS[saved.quiz] ? saved.quiz : fallback.quiz };
    } catch { return fallback; }
  })();
  function saveEditorialSettings() { try { localStorage.setItem('technorizon-editorial-settings-v1', JSON.stringify(editorialSettings)); } catch {} }
  function renderEditorialSetup() {
    document.querySelectorAll('[data-ed-note]').forEach(node => { node.textContent = ed('note'); });
    document.querySelectorAll('[data-ed-level-label]').forEach(node => { node.textContent = ed('level'); });
    document.querySelectorAll('[data-ed-diff]').forEach(btn => {
      const game = btn.dataset.edGame;
      btn.textContent = edLevelLabel(btn.dataset.edDiff) + ' · ' + ED_LEVELS[btn.dataset.edDiff].points + ' pts';
      const active = editorialSettings[game] === btn.dataset.edDiff;
      btn.classList.toggle('active', active); btn.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('[data-ed-diff]').forEach(btn => btn.addEventListener('click', () => {
    editorialSettings[btn.dataset.edGame] = btn.dataset.edDiff; saveEditorialSettings(); renderEditorialSetup();
  }));
  const editorialQuizBank = ED_QUIZ_RAW.map((row, index) => {
    const [level, decade, cat, text, good, bad, detail, cover] = row;
    return { id: `ed-quiz-${index + 1}`, level, decade, cat, text, answers: [good, ...bad], correct: 0, detail, cover: cover || null, editorial: true };
  });
  const editorialIntoxBank = ED_INTOX_RAW.map((row, index) => {
    const [level, decade, cat, text, answer, detail] = row;
    return { id: `ed-intox-${index + 1}`, level, decade, cat, text, answer, detail, editorial: true };
  });
  // Mélange éditorial + généré selon le niveau. Les questions éditoriales
  // d'une autre époque sont exclues quand une époque précise est choisie ;
  // les questions Technorizon/Jaya (décennie « all ») ne sortent qu'en
  // « Toutes époques ». Anti-répétition par niveau et époque, aucun score perdu.
  function drawEditorialMix(game, generatedBank, editorialBank) {
    const level = editorialSettings[game];
    const decade = decadeState[game];
    const edPool = editorialBank.filter(q => q.level === level && (decade === 'all' || q.decade === decade));
    const genPool = questionsForDecade(generatedBank, decade);
    const wanted = Math.min(ED_LEVELS[level].editorial, ROUNDS);
    const edChosen = edPool.length ? drawUnseen(edPool, Math.min(wanted, edPool.length), `${game}-ed-${level}-${decade}`) : [];
    const genChosen = genPool.length ? drawUnseen(genPool, ROUNDS - edChosen.length, `${game}-${decade}`) : [];
    let questions = shuffle([...edChosen, ...genChosen]);
    if (questions.length < ROUNDS) { // repli sûr, partie toujours complète
      const rest = shuffle([...editorialBank, ...generatedBank]).filter(q => !questions.includes(q));
      questions = [...questions, ...rest.slice(0, ROUNDS - questions.length)];
    }
    // Réponses mélangées à chaque partie (la bonne réponse est stockée en 1re position)
    return questions.map(q => {
      if (!Array.isArray(q.answers)) return q;
      const good = q.answers[q.correct];
      const answers = shuffle(q.answers);
      return { ...q, answers, correct: answers.indexOf(good) };
    });
  }
  const edBadge = question => question && question.editorial
    ? ` · ${escapeHtml(question.cat)} · ${escapeHtml(edLevelLabel(question.level))}` : '';
  const edExplain = question => question && question.detail
    ? `<span class="ed-explain"><strong>${escapeHtml(ed('explain'))}</strong> ${escapeHtml(question.detail)}</span>` : '';
  // Chantier 4 : toutes les dates de jeu sont en Europe/Paris.
  const parisDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const addDaysStr = (date, days) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
  const mondayOf = date => { const d = new Date(date + 'T12:00:00Z'); const shift = (d.getUTCDay() + 6) % 7; return addDaysStr(date, -shift); };
  const today = () => parisDate();
  const yesterday = () => addDaysStr(today(), -1);

  const defaultState = () => ({ name: '', points: 0, streak: 0, lastPlayed: '', gamesPlayed: 0, ranking: [], seen: {}, badges: [], stats: { correct: 0, bestCombo: 0, perfect: 0, weekend: false, byGame: {} }, daily: { lastDate: '', lastScore: 0, count: 0, best: 0 }, best: {}, goals: { date: '', games: {}, record: false, top10: false }, streakFreeze: 1, freezeWeek: '', duel: { created: 0, played: 0, wins: 0 }, party: { played: 0 }, radio: { played: 0, correct: 0, best: 0, showPlayed: 0, showWins: 0 }, identity: { code: '', createdAt: '', consentContact: false, consentAt: '', contactEmail: '' } });
  // Chantier 2 : niveaux et badges, calculés depuis le profil existant
  // (aucun point ni score déjà acquis n'est perdu, badges rétroactifs).
  const LEVELS = [
    { id: 'decouverte', name: 'Découverte', nameEn: 'Discovery', min: 0 },
    { id: 'clubber', name: 'Clubber', nameEn: 'Clubber', min: 1500 },
    { id: 'resident', name: 'Résident', nameEn: 'Resident', min: 6000 },
    { id: 'legende', name: 'Légende Technorizon', nameEn: 'Technorizon Legend', min: 15000 }
  ];
  const levelName = level => (lang === 'fr' ? level.name : level.nameEn);
  function playerLevel(points) {
    let current = LEVELS[0];
    LEVELS.forEach(level => { if (points >= level.min) current = level; });
    const next = LEVELS[LEVELS.indexOf(current) + 1] || null;
    const progress = next ? Math.min(100, Math.round(((points - current.min) / (next.min - current.min)) * 100)) : 100;
    return { current, next, progress };
  }
  const BADGES = [
    { id: 'first-game', icon: '🎧', name: 'Première partie', nameEn: 'First game', test: p => p.gamesPlayed >= 1 },
    { id: 'five-games', icon: '🎶', name: 'Habitué de la Game Zone', nameEn: 'Game Zone regular', test: p => p.gamesPlayed >= 5 },
    { id: 'on-fire', icon: '🔥', name: 'En feu : 5 d’affilée', nameEn: 'On fire: 5 in a row', test: p => (p.stats.bestCombo || 0) >= 5 },
    { id: 'flawless', icon: '⭐', name: 'Sans faute', nameEn: 'Flawless', test: p => (p.stats.perfect || 0) >= 1 },
    { id: 'blind-fan', icon: '🎵', name: 'Oreille d’or (Blind Test)', nameEn: 'Golden ear (Blind Test)', test: p => (p.stats.byGame.blind || 0) >= 3 },
    { id: 'quiz-brain', icon: '🧠', name: 'Cerveau électro', nameEn: 'Electro brain', test: p => (p.stats.byGame.quiz || 0) >= 3 },
    { id: 'intox-pro', icon: '⚡', name: 'Détecteur d’intox', nameEn: 'Myth detector', test: p => (p.stats.byGame.intox || 0) >= 3 },
    { id: 'loyal', icon: '📅', name: 'Fidèle : 3 jours de série', nameEn: 'Loyal: 3-day streak', test: p => p.streak >= 3 },
    { id: 'weekend', icon: '🎉', name: 'Clubber du week-end', nameEn: 'Weekend clubber', test: p => Boolean(p.stats.weekend) },
    { id: 'legend', icon: '👑', name: 'Légende Technorizon', nameEn: 'Technorizon Legend', test: p => p.points >= 15000 },
    { id: 'daily-first', icon: '🏆', name: 'Premier défi du jour', nameEn: 'First daily challenge', test: p => Boolean(p.daily && p.daily.count >= 1) },
    { id: 'daily-regular', icon: '📅', name: 'Habitué du défi : 7 défis', nameEn: 'Daily regular: 7 challenges', test: p => Boolean(p.daily && p.daily.count >= 7) },
    { id: 'duel-first', icon: '⚔️', name: 'Premier duel', nameEn: 'First duel', test: p => Boolean(p.duel && ((p.duel.created || 0) + (p.duel.played || 0)) >= 1) },
    { id: 'duel-win', icon: '🏆', name: 'Vainqueur en duel', nameEn: 'Duel winner', test: p => Boolean(p.duel && (p.duel.wins || 0) >= 1) },
    { id: 'party-host', icon: '🎉', name: 'Ambianceur de soirée', nameEn: 'Party host', test: p => Boolean(p.party && (p.party.played || 0) >= 1) },
    { id: 'radio-first', icon: '📻', name: 'Premier titre en direct', nameEn: 'First live track', test: p => Boolean(p.radio && (p.radio.played || 0) >= 1) },
    { id: 'radio-ear', icon: '🎧', name: 'Oreille du direct : 5 titres', nameEn: 'Live ear: 5 tracks', test: p => Boolean(p.radio && (p.radio.correct || 0) >= 5) },
    { id: 'show-champion', icon: '🏆', name: 'Champion d’émission', nameEn: 'Show champion', test: p => Boolean(p.radio && (p.radio.showWins || 0) >= 1) }
  ];
  const badgeName = badge => (lang === 'fr' ? badge.name : badge.nameEn);
  function earnedBadges() { return BADGES.filter(badge => { try { return badge.test(player); } catch { return false; } }); }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const state = { ...defaultState(), ...saved };
      state.stats = { ...defaultState().stats, ...(saved.stats || {}) };
      state.stats.byGame = { ...(saved.stats && saved.stats.byGame ? saved.stats.byGame : {}) };
      state.badges = Array.isArray(saved.badges) ? saved.badges : [];
      state.daily = { ...defaultState().daily, ...(saved.daily || {}) };
      state.best = saved.best && typeof saved.best === 'object' ? saved.best : {};
      state.goals = { ...defaultState().goals, ...(saved.goals || {}) };
      state.goals.games = saved.goals && saved.goals.games ? saved.goals.games : {};
      state.streakFreeze = Number.isInteger(saved.streakFreeze) ? saved.streakFreeze : 1;
      state.freezeWeek = saved.freezeWeek || '';
      state.duel = { ...defaultState().duel, ...(saved.duel || {}) };
      state.party = { ...defaultState().party, ...(saved.party || {}) };
      state.radio = { ...defaultState().radio, ...(saved.radio || {}) };
      state.identity = { ...defaultState().identity, ...(saved.identity || {}) };
      return state;
    } catch { return defaultState(); }
  }
  let player = loadState();

  function drawUnseen(list, count, key) {
    player.seen = player.seen && typeof player.seen === 'object' ? player.seen : {};
    let seen = Array.isArray(player.seen[key]) ? player.seen[key] : [];
    let available = list.filter(item => !seen.includes(item.id));
    if (available.length < count) {
      seen = [];
      available = [...list];
    }
    const chosen = sample(available, count);
    player.seen[key] = [...seen, ...chosen.map(item => item.id)];
    saveState();
    return chosen;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    renderProfile();
  }

  function cleanName(value) {
    return String(value || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
  }
  // Chantier 8 : modération simple des pseudos + identité protégée.
  // Le code personnel reste sur l'appareil ; seul son envoi aux scores
  // permet au serveur de lier le pseudo à son propriétaire (empreinte
  // côté serveur, jamais le code en clair en base). Aucun lot promis.
  const BLOCKED_NAME_PARTS = ['merde','putain','connard','connasse','salope','encule','nique','bite','couille','porn','nazi','hitler','fuck','shit','bitch','asshole'];
  const RESERVED_NAMES = ['technorizon','jaya','admin','administrateur','moderateur','moderation','officiel','official','freddy','gaby'];
  const normalizeNameKey = value => cleanName(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[@4]/g, 'a').replace(/[0]/g, 'o').replace(/[1!|]/g, 'i').replace(/[3]/g, 'e').replace(/[5$]/g, 's').replace(/[^a-z0-9]/g, '');
  function validatePlayerName(value) {
    const name = cleanName(value);
    if (name.length < 2) return { ok: false, name, error: lang === 'fr' ? 'Choisis un pseudo d’au moins 2 caractères.' : 'Choose a nickname of at least 2 characters.' };
    if (!/^[\p{L}\p{N} ._'-]+$/u.test(name)) return { ok: false, name, error: lang === 'fr' ? 'Pseudo : lettres, chiffres, espaces, point, tiret et apostrophe seulement.' : 'Nickname: letters, numbers, spaces, dot, hyphen and apostrophe only.' };
    const key = normalizeNameKey(name);
    if (RESERVED_NAMES.some(word => key === word || key.startsWith(word))) return { ok: false, name, error: lang === 'fr' ? 'Ce pseudo est réservé à l’équipe Technorizon. Choisis-en un autre.' : 'This nickname is reserved for the Technorizon team. Please choose another.' };
    if (BLOCKED_NAME_PARTS.some(word => key.includes(word))) return { ok: false, name, error: lang === 'fr' ? 'Ce pseudo n’est pas accepté dans la Game Zone. Choisis-en un autre.' : 'This nickname is not accepted in the Game Zone. Please choose another.' };
    return { ok: true, name, error: '' };
  }
  function generatePlayerCode() {
    const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    const chars = [...bytes].map(byte => alphabet[byte % alphabet.length]).join('');
    return `TZ-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
  }
  function ensurePlayerCode() {
    player.identity = player.identity || { code: '', createdAt: '', consentContact: false, consentAt: '', contactEmail: '' };
    if (!/^TZ-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(player.identity.code || '')) {
      player.identity.code = generatePlayerCode();
      player.identity.createdAt = new Date().toISOString();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(player)); } catch {}
    }
    return player.identity.code;
  }
  function newScoreEventId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'evt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  // Chantier 1 : on joue d'abord, le pseudo n'est demandé qu'à la fin
  // pour enregistrer le score au classement.
  function ensureProfile() { return true; }

  function renderJayaWelcome() {
    const node = $('#jaya-welcome');
    if (!node) return;
    const level = levelName(playerLevel(player.points).current);
    if (player.name && player.streak >= 2) node.textContent = jayaVaried('welcomeStreak').replace('{streak}', player.streak).replace('{name}', player.name);
    else if (player.name) node.textContent = jayaVaried('welcomeBack').replace('{name}', player.name).replace('{level}', level);
    else node.textContent = jayaVaried('welcomeNew');
  }
  function renderProfile() {
    $('#player-name').value = player.name;
    $('#total-points').textContent = player.points;
    $('#daily-streak').textContent = player.streak;
    $('#games-played').textContent = player.gamesPlayed;
    const { current, next, progress } = playerLevel(player.points);
    const levelNode = $('#player-level-name');
    if (levelNode) levelNode.textContent = levelName(current);
    const nextNode = $('#player-level-next');
    if (nextNode) nextNode.textContent = next ? gz('nextLevel', { points: next.min - player.points, level: levelName(next) }) : gz('maxLevel');
    const fill = $('#player-level-fill');
    if (fill) fill.style.width = progress + '%';
    const bar = $('#player-level-bar');
    if (bar) bar.setAttribute('aria-valuenow', String(progress));
    const earned = earnedBadges();
    const earnedIds = earned.map(badge => badge.id);
    // Synchronisation silencieuse : les badges déjà mérités par l'ancien
    // profil sont reconnus sans annonce, seuls les nouveaux sont célébrés.
    if (JSON.stringify(player.badges) !== JSON.stringify(earnedIds)) {
      player.badges = earnedIds;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(player)); } catch {}
    }
    const grid = $('#badges-grid');
    if (grid) grid.innerHTML = BADGES.map(badge => {
      const has = earnedIds.includes(badge.id);
      return `<li class="badge-chip ${has ? 'is-earned' : 'is-locked'}" title="${escapeHtml(badgeName(badge))}"><span aria-hidden="true">${badge.icon}</span>${escapeHtml(badgeName(badge))}</li>`;
    }).join('');
    const count = $('#badges-count');
    if (count) count.textContent = gz('badgesCount', { earned: earned.length, total: BADGES.length });
    if (typeof renderObjectives === 'function') renderObjectives();
    renderJayaWelcome();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  const GAME_KEYS = { 'Blind Test': 'blind-express', 'Blind Test Soirée': 'blind-party', 'Blind Test Party': 'blind-party', 'Hit ou Intox': 'intox', 'Hit or Myth': 'intox', 'TechnoQuiz': 'quiz' };

  function rankingRow(row, index) {
    const medals = ['🥇','🥈','🥉'];
    return `<li><span class="ranking-rank">${medals[index] || index + 1}</span><span class="ranking-name">${escapeHtml(row.player_name)}</span><strong class="ranking-points">${Number(row.score) || 0} pts</strong></li>`;
  }

  async function loadOnlineRankings() {
    const status = $('#ranking-status');
    try {
      const games = ['blind-express', 'blind-party', 'intox', 'quiz'];
      const results = await Promise.all(games.map(async game => {
        const response = await fetch(`/api/game-leaderboard?game=${game}&limit=10`, { cache: 'no-store' });
        if (!response.ok) throw new Error('leaderboard');
        return [game, await response.json()];
      }));
      results.forEach(([game, data]) => {
        const list = $(`#ranking-${game}`);
        const rows = Array.isArray(data.items) ? data.items : [];
        list.innerHTML = rows.length
          ? rows.map(rankingRow).join('')
          : `<li><span class="ranking-rank">–</span><span class="ranking-name">${escapeHtml(t('emptyRanking'))}</span><strong class="ranking-points">0 ${t('pt')}</strong></li>`;
      });
      if (status) status.textContent = '';
    } catch {
      if (status) status.textContent = 'Classements momentanément indisponibles.';
    }
    if (typeof loadDailyBoards === 'function') loadDailyBoards();
  }

  let fullRankingGame = 'blind-express';
  let fullRankingOffset = 0;
  const FULL_RANKING_PAGE = 50;

  function fullRankingRow(row) {
    const rank = Number(row.rank) || 0;
    const medals = ['🥇','🥈','🥉'];
    const mine = player.name && String(row.player_name).toLocaleLowerCase() === player.name.toLocaleLowerCase();
    return `<li class="${mine ? 'is-me' : ''}"><span class="ranking-rank">${medals[rank - 1] || rank}</span><span class="ranking-name">${escapeHtml(row.player_name)}</span><strong class="ranking-points">${Number(row.score) || 0} pts</strong></li>`;
  }

  async function fetchFullRanking({ reset = false, search = '' } = {}) {
    const list = $('#full-ranking-list');
    const status = $('#full-ranking-status');
    const more = $('#load-more-ranking');
    if (reset) { fullRankingOffset = 0; list.innerHTML = ''; }
    status.textContent = 'Chargement…';
    try {
      const params = new URLSearchParams({ game: fullRankingGame, limit: String(FULL_RANKING_PAGE), offset: String(fullRankingOffset), full: '1' });
      if (player.name) params.set('me', player.name);
      if (search) params.set('search', search);
      const response = await fetch('/api/game-leaderboard?' + params, { cache: 'no-store' });
      if (!response.ok) throw new Error('leaderboard');
      const data = await response.json();
      const rows = Array.isArray(data.items) ? data.items : [];
      if (reset && !rows.length) list.innerHTML = '<li><span class="ranking-rank">–</span><span class="ranking-name">Aucun joueur trouvé</span><strong class="ranking-points">0 pt</strong></li>';
      else list.insertAdjacentHTML('beforeend', rows.map(fullRankingRow).join(''));
      fullRankingOffset += rows.length;
      more.hidden = Boolean(search) || rows.length < FULL_RANKING_PAGE;
      status.textContent = data.total ? `${data.total} joueur${data.total > 1 ? 's' : ''} classé${data.total > 1 ? 's' : ''}` : '';
      const mine = $('#my-ranking-position');
      if (data.me && data.me.rank) mine.textContent = `🏁 Ma position : ${data.me.rank}e sur ${data.total} · ${data.me.score} pts`;
      else mine.textContent = '';
    } catch {
      status.textContent = 'Classement momentanément indisponible.';
    }
  }

  $('#open-full-ranking')?.addEventListener('click', () => {
    $('#full-ranking').hidden = false;
    $('#full-ranking').scrollIntoView({ behavior: 'smooth', block: 'start' });
    fetchFullRanking({ reset: true });
  });
  $('#close-full-ranking')?.addEventListener('click', () => { $('#full-ranking').hidden = true; });
  document.querySelectorAll('.full-ranking-tab').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.full-ranking-tab').forEach(item => item.classList.toggle('active', item === button));
    fullRankingGame = button.dataset.rankingGame;
    $('#ranking-search').value = '';
    fetchFullRanking({ reset: true });
  }));
  $('#ranking-search-form')?.addEventListener('submit', event => {
    event.preventDefault();
    fetchFullRanking({ reset: true, search: cleanName($('#ranking-search').value) });
  });
  $('#load-more-ranking')?.addEventListener('click', () => fetchFullRanking());

  async function submitOnlineScore(gameName, score, era = 'all', meta = {}) {
    const game = GAME_KEYS[gameName] || (String(gameName).toLowerCase().includes('blind') ? 'blind-express' : null);
    if (!game || !player.name || !score) return;
    // Double écriture Blind Test : nouveau classement séparé + historique
    // « blind » conservé, pour ne perdre aucun score existant.
    const targets = game.startsWith('blind-') ? [game, 'blind'] : [game];
    let ok = false;
    for (const target of targets) {
      try {
        const response = await fetch('/api/game-leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: player.name, game: target, score, era, playerCode: ensurePlayerCode(), eventId: newScoreEventId(), correct: Number.isInteger(meta.correct) ? meta.correct : undefined, total: Number.isInteger(meta.total) ? meta.total : undefined })
        });
        if (response.ok) ok = true;
      } catch {}
    }
    if (ok) await loadOnlineRankings();
    else if (typeof queuePendingScore === 'function') queuePendingScore({ name: player.name, game, score, era, playerCode: ensurePlayerCode(), eventId: newScoreEventId(), correct: Number.isInteger(meta.correct) ? meta.correct : undefined, total: Number.isInteger(meta.total) ? meta.total : undefined });
  }

  function completeGame(game, score, meta = {}) {
    const levelBefore = playerLevel(player.points).current;
    const badgesBefore = new Set(player.badges || []);
    const date = today();
    const week = mondayOf(date);
    if (player.freezeWeek !== week) { player.streakFreeze = 1; player.freezeWeek = week; }
    if (player.lastPlayed !== date) {
      if (player.lastPlayed === yesterday()) player.streak += 1;
      else if (player.lastPlayed === addDaysStr(date, -2) && player.streak > 0 && (player.streakFreeze || 0) > 0) {
        player.streakFreeze -= 1; player.streak += 1; meta.freezeUsed = true;
      } else player.streak = 1;
      player.lastPlayed = date;
    }
    if (typeof ensureGoalsToday === 'function') {
      const goals = ensureGoalsToday();
      if (meta.historyKey) goals.games[meta.historyKey] = true;
      player.best = player.best || {};
      if (meta.historyKey && score > (player.best[meta.historyKey] || 0)) {
        if ((player.best[meta.historyKey] || 0) > 0) goals.record = true;
        player.best[meta.historyKey] = score;
      }
    }
    player.points += score;
    player.gamesPlayed += 1;
    player.stats.correct = (player.stats.correct || 0) + (meta.correct || 0);
    player.stats.bestCombo = Math.max(player.stats.bestCombo || 0, meta.bestCombo || 0);
    if (meta.total && meta.correct === meta.total) player.stats.perfect = (player.stats.perfect || 0) + 1;
    const day = new Date().getDay();
    if (day === 0 || day === 6) player.stats.weekend = true;
    if (meta.historyKey) player.stats.byGame[meta.historyKey] = (player.stats.byGame[meta.historyKey] || 0) + 1;
    player.ranking.push({ name: player.name, score, game, at: Date.now() });
    player.ranking = player.ranking.sort((a, b) => b.score - a.score).slice(0, 20);
    saveState();
    submitOnlineScore(game, score, meta.era || 'all', meta);
    const levelAfter = playerLevel(player.points).current;
    return {
      levelUp: levelAfter.id !== levelBefore.id ? levelAfter : null,
      newBadges: earnedBadges().filter(badge => !badgesBefore.has(badge.id)),
      freezeUsed: Boolean(meta.freezeUsed)
    };
  }

  $('#profile-form').addEventListener('submit', event => {
    event.preventDefault();
    const checked = validatePlayerName($('#player-name').value);
    if (!checked.ok) { $('#player-name').setCustomValidity(checked.error); $('#player-name').reportValidity(); return; }
    $('#player-name').setCustomValidity('');
    player.name = checked.name;
    ensurePlayerCode();
    $('#profile-form').classList.remove('needs-name');
    saveState();
  });

  document.querySelectorAll('.game-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.game-tab').forEach(item => item.classList.toggle('active', item === tab));
      document.querySelectorAll('.game-panel').forEach(panel => {
        const active = panel.id === `game-${tab.dataset.game}`;
        panel.hidden = !active;
        panel.classList.toggle('active', active);
      });
      stopBlindAudio();
    });
  });

  function loading(stage, text) {
    stage.innerHTML = `<div class="loading-ring"></div><p>${escapeHtml(text)}</p>`;
  }

  const gameHistory = { blind: [], intox: [], quiz: [] };
  function unlocksHtml(outcome) {
    if (!outcome) return '';
    const lines = [];
    if (outcome.levelUp) lines.push(gz('levelUp', { level: levelName(outcome.levelUp) }));
    outcome.newBadges.forEach(badge => lines.push(gz('newBadge', { badge: badge.icon + ' ' + badgeName(badge) })));
    if (outcome.freezeUsed && typeof dc === 'function') lines.push(dc('freezeSaved'));
    return lines.map(line => `<p class="result-unlock">${escapeHtml(line)}</p>`).join('');
  }
  function result(stage, game, score, restart, historyKey) {
    const history = gameHistory[historyKey] || [];
    const correctCount = history.filter(item => item.correct).length;
    let bestCombo = 0; let run = 0;
    history.forEach(item => { run = item.correct ? run + 1 : 0; bestCombo = Math.max(bestCombo, run); });
    let completed = false;
    let outcome = null;
    const finish = () => {
      if (!completed && player.name) {
        completed = true;
        outcome = completeGame(game, score, { correct: correctCount, total: history.length, bestCombo, historyKey, era: decadeState[historyKey] || 'all' });
      }
    };
    finish();
    const recap = (gameHistory[historyKey] || []).map(item =>
      `<li class="${item.correct ? 'ok' : ''}">${item.correct ? '✅' : '❌'} ${escapeHtml(item.label)}</li>`).join('');
    stage.innerHTML = `${jayaHost(jayaFinalMessage(correctCount, history.length), 'finish')}
      <div class="result-score">${score}</div>
      <h3 class="result-title">${escapeHtml(t('finished'))}</h3>
      <p class="result-text">${player.name ? escapeHtml(t('added', { name: player.name })) : escapeHtml(t('yourNickname'))}</p>
      ${player.name ? '' : `<form class="result-name-form"><input maxlength="18" autocomplete="nickname" placeholder="${escapeHtml(t('nickname'))}" aria-label="${escapeHtml(t('yourNickname'))}"><button class="primary-action" type="submit">${escapeHtml(t('saveScore'))}</button></form>`}
      <div class="result-unlocks">${unlocksHtml(outcome)}</div>
      ${recap ? `<h4>${escapeHtml(t('recap'))}</h4><ol class="result-recap">${recap}</ol>` : ''}
      <div class="result-actions">
        <button class="primary-action" data-action="replay" type="button">${escapeHtml(t('replay'))}</button>
        <button class="secondary-action" data-action="share" type="button">${escapeHtml(t('shareScore'))}</button>
        <button class="secondary-action" data-action="image" type="button">${escapeHtml(gz('imageFacebook'))}</button>
        <button class="secondary-action" data-action="duel" type="button">⚔️ Défier un ami</button>
        <a class="secondary-action" href="/" target="_blank" rel="noopener">${escapeHtml(t('listenRadio'))}</a>
      </div>
      <p class="share-game-status" aria-live="polite"></p>`;
    stage.querySelector('[data-action="replay"]').addEventListener('click', restart);
    stage.querySelector('[data-action="duel"]')?.addEventListener('click', () => { if (typeof openGamePanel === 'function') openGamePanel('duel'); if (typeof startDuelCreate === 'function') startDuelCreate(''); });
    stage.querySelector('[data-action="share"]').addEventListener('click', async () => {
      const url = 'https://www.technorizon.fr/jeux-musicaux.html';
      const text = t('scoreShareText', { score, game });
      const status = stage.querySelector('.share-game-status');
      try {
        if (navigator.share) await navigator.share({ title: 'Technorizon – Game Zone', text, url });
        else { await navigator.clipboard.writeText(text + ' ' + url); if (status) status.textContent = 'Score copié ✓'; }
      } catch (e) { if (e && e.name !== 'AbortError' && status) status.textContent = text + ' ' + url; }
    });
    stage.querySelector('[data-action="image"]').addEventListener('click', async event => {
      const status = stage.querySelector('.share-game-status');
      event.currentTarget.disabled = true;
      try { await shareResultImage(game, score, status); }
      finally { event.currentTarget.disabled = false; }
    });
    const form = stage.querySelector('.result-name-form');
    if (form) form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('input');
      const checked = validatePlayerName(input.value);
      if (!checked.ok) { input.setCustomValidity(checked.error); input.reportValidity(); return; }
      input.setCustomValidity('');
      player.name = checked.name;
      ensurePlayerCode();
      saveState();
      finish();
      const unlocks = stage.querySelector('.result-unlocks');
      if (unlocks) unlocks.innerHTML = unlocksHtml(outcome);
      form.remove();
      stage.querySelector('.result-text').textContent = t('added', { name: player.name });
    });
  }

  // Chantier 2 : image de résultat 1200x630 pour Facebook
  // (score, rang ou niveau, logo officiel, Jaya, slogan).
  function loadShareImage(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function myOnlineRank(game) {
    const key = GAME_KEYS[game];
    if (!key || !player.name) return null;
    try {
      const params = new URLSearchParams({ game: key, limit: '1', full: '1', me: player.name });
      const response = await fetch('/api/game-leaderboard?' + params, { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined });
      if (!response.ok) return null;
      const data = await response.json();
      return data.me && data.me.rank ? data.me.rank : null;
    } catch { return null; }
  }
  async function buildResultImage(game, score) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext('2d');
    const bose = document.documentElement.dataset.gamesTheme === 'bose';
    const bg = ctx.createLinearGradient(0, 0, 1200, 630);
    if (bose) { bg.addColorStop(0, '#151516'); bg.addColorStop(1, '#040405'); }
    else { bg.addColorStop(0, '#1b1f26'); bg.addColorStop(0.55, '#101217'); bg.addColorStop(1, '#0a0c11'); }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1200, 630);
    ctx.strokeStyle = bose ? 'rgba(220,220,225,.35)' : 'rgba(163,216,223,.45)';
    ctx.lineWidth = 3; ctx.strokeRect(24, 24, 1152, 582);
    const [logo, jaya] = await Promise.all([loadShareImage('/ImageLogoFinal.png'), loadShareImage('/JayaV2.jpg')]);
    if (logo) {
      const w = 300; const h = w * logo.height / logo.width;
      ctx.drawImage(logo, 64, 36, w, h);
    }
    if (jaya) {
      ctx.save();
      ctx.beginPath(); ctx.arc(1010, 190, 110, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      const side = Math.min(jaya.width, jaya.height);
      ctx.drawImage(jaya, (jaya.width - side) / 2, (jaya.height - side) / 2, side, side, 900, 80, 220, 220);
      ctx.restore();
      ctx.beginPath(); ctx.arc(1010, 190, 110, 0, Math.PI * 2);
      ctx.strokeStyle = bose ? '#d7d7da' : '#a3d8df'; ctx.lineWidth = 4; ctx.stroke();
    }
    const rank = await myOnlineRank(game);
    const level = levelName(playerLevel(player.points).current);
    ctx.fillStyle = bose ? '#d7d7da' : '#a3d8df';
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText('GAME ZONE TECHNORIZON', 64, 250);
    ctx.fillStyle = '#f2f5f7';
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.fillText(game, 64, 330);
    ctx.font = '900 110px system-ui, sans-serif';
    ctx.fillText(score + ' pts', 64, 455);
    ctx.font = '700 36px system-ui, sans-serif';
    ctx.fillStyle = '#c7d2da';
    const who = player.name ? player.name + ' · ' : '';
    ctx.fillText(who + (rank ? gz('rankLabel') + ' #' + rank + ' · ' : '') + gz('levelLabel') + ' ' + level, 64, 520);
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillStyle = bose ? '#e7e7e9' : '#edf1f5';
    ctx.fillText('Technorizon.fr — La musique sans frontières', 64, 578);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }
  async function shareResultImage(game, score, status) {
    const blob = await buildResultImage(game, score);
    if (!blob) { if (status) status.textContent = t('scoreShareText', { score, game }); return; }
    const file = new File([blob], 'technorizon-game-zone-score.png', { type: 'image/png' });
    const text = t('scoreShareText', { score, game });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: 'Technorizon – Game Zone', text, files: [file] });
        if (status) status.textContent = gz('imageShared');
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'technorizon-game-zone-score.png';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (status) status.textContent = gz('imageSaved');
  }

  function progressHtml(current, total, score, combo) {
    const pct = total ? Math.round((current / total) * 100) : 0;
    return `<div class="game-progress"><div class="game-progress-meta"><span>${escapeHtml(t('questionOf', { current, total }))}</span><span>${score} pts${combo > 1 ? ' · 🔥 ' + escapeHtml(t('streakCombo', { count: combo })) : ''}</span></div><div class="game-progress-track"><span class="game-progress-fill" style="width:${pct}%"></span></div></div>`;
  }

  // Chronomètre anti-triche : 10 secondes par question
  let questionTimer = null;
  let questionDeadline = 0;
  function stopQuestionTimer() {
    if (questionTimer) clearInterval(questionTimer);
    questionTimer = null;
  }
  function startQuestionTimer(stage, onTimeout, seconds = 10) {
    stopQuestionTimer();
    const wrap = stage.querySelector('.question-wrap');
    if (!wrap) return;
    const total = Math.max(1, Math.round(seconds));
    const timer = document.createElement('div');
    timer.className = 'question-timer';
    timer.innerHTML = `<span class="timer-label">⏱ <strong>${total}</strong>s</span><span class="timer-track"><span class="timer-fill"></span></span>`;
    wrap.insertBefore(timer, wrap.firstChild);
    const value = timer.querySelector('strong');
    const fill = timer.querySelector('.timer-fill');
    questionDeadline = Date.now() + total * 1000;
    const tick = () => {
      const remainingMs = questionDeadline - Date.now();
      if (value) value.textContent = String(Math.max(0, Math.ceil(remainingMs / 1000)));
      if (fill) fill.style.width = Math.max(0, Math.min(100, (remainingMs / (total * 1000)) * 100)) + '%';
      if (remainingMs <= 0) { stopQuestionTimer(); onTimeout(); }
    };
    questionTimer = setInterval(tick, 200);
  }
  function timeoutRound(stage, state, correctSelector, feedbackText, nextAction) {
    if (state.locked) return;
    state.locked = true;
    stage.querySelectorAll('.answer-btn').forEach(item => {
      item.disabled = true;
      if (correctSelector(item)) item.classList.add('correct');
    });
    const feedback = stage.querySelector('.feedback');
    if (feedback) {
      feedback.className = 'feedback bad';
      feedback.textContent = feedbackText;
    }
    setJayaReaction(stage, false);
    addNextButton(stage.querySelector('.question-wrap'), nextAction);
  }

  // Blind Test — chantier 3 : difficultés, packs, jokers, bonus, pochette
  const BLIND_DIFFS = {
    facile: { clip: 15, bonus: 0, labelKey: 'diffFacile' },
    club: { clip: 7, bonus: 15, labelKey: 'diffClub' },
    expert: { clip: 3, bonus: 30, labelKey: 'diffExpert' },
    jaya: { clip: 4, bonus: 40, labelKey: 'diffJaya' }
  };
  const normKey = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const primaryArtist = artist => String(artist || '').split(/\s+(?:feat\.|&|vs|x|,)\s*/i)[0].trim();
  // Doublons ambigus neutralisés : même titre + même artiste principal = une seule entrée jouable
  const blindBank = (() => {
    const seen = new Set(); const bank = [];
    blindTracks.forEach(track => {
      const key = normKey(track.title) + '|' + normKey(primaryArtist(track.artist));
      if (seen.has(key)) return;
      seen.add(key); bank.push(track);
    });
    return bank;
  })();
  const packArtists = list => new Set(list.split('|'));
  const BLIND_PACKS = {
    all: { labelKey: 'packAll', test: () => true },
    eurodance90: { labelKey: 'packEurodance90', artists: packArtists("SNAP!|2 Unlimited|Haddaway|Culture Beat|Corona|Gala|La Bouche|Real McCoy|Dr. Alban|Ice MC|Whigfield|Captain Hollywood Project|Maxx|Masterboy|Twenty 4 Seven|Cappella|Ace of Base|Scatman John|E-Type|DJ BoBo|Fun Factory|Le Click|Rozalla|Crystal Waters|Robin S|CeCe Peniston|Black Box|C+C Music Factory|M People|Livin' Joy|Alex Party|Nightcrawlers|Ultra Naté|Vengaboys|Aqua|DJ Dado|Technotronic|Cher|Moloko"), test: t => decadeOf(t) === '90s' },
    trance: { labelKey: 'packTrance', artists: packArtists("Robert Miles|Sash!|Faithless|Darude|ATB|Alice Deejay|Paul van Dyk|Binary Finary|Energy 52|Delerium|Chicane|Tiësto|Armin van Buuren|Ian Van Dahl|Lasgo|Sylver|Milk Inc.|Special D.|Groove Coverage|Cascada|Kate Ryan|September|Basshunter|DJ Dado|Gigi D'Agostino|Eiffel 65") },
    french: { labelKey: 'packFrench', artists: packArtists('Daft Punk|Stardust|Modjo|Bob Sinclar|David Guetta|Martin Solveig|Laurent Wolf|Pakito|Justice|Ofenbach|Kungs|Feder|Klingande|DJ Snake') },
    edm2010: { labelKey: 'packEdm2010', test: t => decadeOf(t) === '2010s' },
    backintime: { labelKey: 'packBackintime', test: t => ['80s', '90s'].includes(decadeOf(t)) },
    club: { labelKey: 'packClub', test: t => ['2000s', '2010s'].includes(decadeOf(t)) },
    furax: { labelKey: 'packFurax', artists: packArtists("Darude|Faithless|Tiësto|Armin van Buuren|Scooter|Special D.|Groove Coverage|Cascada|Basshunter|Pakito|Benny Benassi|Fedde Le Grand|Tomcraft|Mason|deadmau5|Fisher|CamelPhat|John Summit|James Hype|Acraze|Eliza Rose|Showtek|DVBBS|Hardwell|Dimitri Vegas & Like Mike|The Prodigy|The Chemical Brothers|808 State|Energy 52|Binary Finary|Paul van Dyk|Sash!|Robert Miles|Alice Deejay|ATB") }
  };
  function blindPool() {
    const pack = BLIND_PACKS[blindSettings.pack] || BLIND_PACKS.all;
    let pool = blindBank.filter(track => (!pack.artists || pack.artists.has(primaryArtist(track.artist))) && (!pack.test || pack.test(track)));
    if (decadeState.blind !== 'all') pool = pool.filter(track => decadeOf(track) === decadeState.blind);
    return pool;
  }
  const blindSettings = (() => {
    const fallback = { diff: 'facile', qtype: 'title', pack: 'all' };
    try {
      const saved = JSON.parse(localStorage.getItem('technorizon-blind-settings-v1') || '{}');
      return {
        diff: BLIND_DIFFS[saved.diff] ? saved.diff : fallback.diff,
        qtype: ['title', 'artist', 'both', 'mix'].includes(saved.qtype) ? saved.qtype : fallback.qtype,
        pack: BLIND_PACKS[saved.pack] ? saved.pack : fallback.pack
      };
    } catch { return fallback; }
  })();
  function saveBlindSettings() { try { localStorage.setItem('technorizon-blind-settings-v1', JSON.stringify(blindSettings)); } catch {} }
  function renderBlindSetup() {
    document.querySelectorAll('[data-bt]').forEach(node => { node.textContent = bt(node.dataset.bt); });
    document.querySelectorAll('[data-blind-diff]').forEach(btn => {
      btn.textContent = bt(BLIND_DIFFS[btn.dataset.blindDiff].labelKey);
      const active = btn.dataset.blindDiff === blindSettings.diff;
      btn.classList.toggle('active', active); btn.setAttribute('aria-pressed', String(active));
    });
    const qLabels = { title: 'qTitle', artist: 'qArtist', both: 'qBoth', mix: 'qMix' };
    document.querySelectorAll('[data-blind-qtype]').forEach(btn => {
      btn.textContent = bt(qLabels[btn.dataset.blindQtype]);
      const active = btn.dataset.blindQtype === blindSettings.qtype;
      btn.classList.toggle('active', active); btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-blind-pack]').forEach(btn => {
      btn.textContent = bt(BLIND_PACKS[btn.dataset.blindPack].labelKey);
      const active = btn.dataset.blindPack === blindSettings.pack;
      btn.classList.toggle('active', active); btn.setAttribute('aria-pressed', String(active));
    });
    const note = $('#blind-setup-note');
    if (note) note.textContent = bt('setupNote', { count: blindPool().length, diff: bt(BLIND_DIFFS[blindSettings.diff].labelKey) });
  }
  document.querySelectorAll('[data-blind-diff]').forEach(btn => btn.addEventListener('click', () => { blindSettings.diff = btn.dataset.blindDiff; saveBlindSettings(); renderBlindSetup(); }));
  document.querySelectorAll('[data-blind-qtype]').forEach(btn => btn.addEventListener('click', () => { blindSettings.qtype = btn.dataset.blindQtype; saveBlindSettings(); renderBlindSetup(); }));
  document.querySelectorAll('[data-blind-pack]').forEach(btn => btn.addEventListener('click', () => {
    blindSettings.pack = btn.dataset.blindPack; saveBlindSettings();
    if (blindSettings.pack !== 'all' && decadeState.blind !== 'all') setDecade('blind', 'all');
    renderBlindSetup();
  }));

  const blind = { questions: [], index: 0, score: 0, locked: false, total: ROUNDS, combo: 0, diff: 'facile', qtype: 'title', pack: 'all', jokers: {}, roundJokerUsed: false, firstPlayAt: 0, preview: null };
  const blindStage = $('#blind-stage');
  const blindAudio = $('#blind-audio');
  function stopBlindAudio() {
    blindAudio.pause();
    blindAudio.currentTime = 0;
  }

  async function startBlind(rounds = ROUNDS) {
    if (!ensureProfile()) return;
    stopBlindAudio();
    blind.total = Number(rounds) === 25 ? 25 : ROUNDS;
    blind.diff = blindSettings.diff; blind.qtype = blindSettings.qtype; blind.pack = blindSettings.pack;
    let pool = blindPool();
    if (pool.length < blind.total) pool = blindBank; // repli sûr, jamais de partie impossible
    blind.questions = drawUnseen(pool, blind.total, `blind-${blind.pack}-${decadeState.blind}`);
    blind.index = 0;
    blind.score = 0;
    blind.combo = 0;
    const jokerUses = blind.total === 25 ? 2 : 1;
    blind.jokers = { replay: jokerUses, fifty: jokerUses, artist: jokerUses, decade: jokerUses };
    gameHistory.blind = [];
    $('#blind-score').textContent = '0 pts';
    await loadBlindRound();
  }

  const previewCache = new Map();
  function fetchPreview(track) {
    const key = track.artist + '|' + track.title;
    if (!previewCache.has(key)) {
      previewCache.set(key, (async () => {
        const params = new URLSearchParams({ artist: track.artist, title: track.title });
        const response = await fetch(`/api/game-preview?${params}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('preview');
        const data = await response.json();
        if (!data.previewUrl || !/^https:\/\//.test(data.previewUrl)) throw new Error('preview');
        // Validation de l'extrait : le morceau renvoyé doit correspondre au titre ou à l'artiste demandé
        const gotTitle = normKey(data.title); const gotArtist = normKey(data.artist);
        const wantTitle = normKey(track.title); const wantArtist = normKey(primaryArtist(track.artist));
        const titleOk = gotTitle && (gotTitle.includes(wantTitle) || wantTitle.includes(gotTitle));
        const artistOk = gotArtist && (gotArtist.includes(wantArtist) || wantArtist.includes(gotArtist));
        if (data.title && data.artist && !titleOk && !artistOk) throw new Error('preview-mismatch');
        const artwork = /^https:\/\//.test(data.artwork || '') ? data.artwork.replace('100x100', '300x300') : '';
        const pre = new Audio(); pre.preload = 'auto'; pre.src = data.previewUrl;
        if (artwork) { const img = new Image(); img.src = artwork; }
        return { url: data.previewUrl, artwork, artist: data.artist || track.artist, title: data.title || track.title };
      })().catch(error => { previewCache.delete(key); throw error; }));
    }
    return previewCache.get(key);
  }
  function blindAnswerLabel(track, qtype) {
    if (qtype === 'artist') return primaryArtist(track.artist);
    if (qtype === 'both') return `${primaryArtist(track.artist)} — ${track.title}`;
    return track.title;
  }
  function blindAnswers(track, qtype) {
    const correct = blindAnswerLabel(track, qtype);
    const seen = new Set([normKey(correct), normKey(track.title), normKey(primaryArtist(track.artist))]);
    const pool = shuffle(blindPool().length >= 8 ? blindPool() : blindBank);
    const alternatives = [];
    for (const item of pool) {
      if (alternatives.length >= 3) break;
      if (item.id === track.id) continue;
      const label = blindAnswerLabel(item, qtype);
      const key = normKey(label);
      if (seen.has(key)) continue;
      if (qtype !== 'title' && normKey(primaryArtist(item.artist)) === normKey(primaryArtist(track.artist))) continue;
      seen.add(key); alternatives.push(label);
    }
    return shuffle([correct, ...alternatives]);
  }
  function revealBlind(track, points) {
    const wrap = blindStage.querySelector('.question-wrap');
    if (!wrap || wrap.querySelector('.blind-reveal')) return;
    const decade = decadeLabel(decadeOf(track));
    const artwork = (blind.preview && blind.preview.artwork) || '/ImageLogoFinal.png';
    const card = document.createElement('div');
    card.className = 'blind-reveal';
    card.innerHTML = `<img src="${escapeHtml(artwork)}" alt="" loading="lazy" onerror="this.src='/ImageLogoFinal.png'"><div><strong>${escapeHtml(primaryArtist(track.artist))} — ${escapeHtml(track.title)}</strong><div class="reveal-meta">${escapeHtml(bt('decadeLine', { decade }))}${blind.pack !== 'all' ? ' · ' + escapeHtml(bt(BLIND_PACKS[blind.pack].labelKey)) : ''}</div>${points ? `<div class="reveal-points">${escapeHtml(bt('pointsDetail', points))}</div>` : ''}</div><div class="reveal-actions"><a class="request-track-btn" href="/dedicaces.html" target="_blank" rel="noopener">${escapeHtml(bt('requestTrack'))}</a><span class="request-track-status" aria-live="polite"></span></div>`;
    wrap.appendChild(card);
    card.querySelector('.request-track-btn').addEventListener('click', async () => {
      const status = card.querySelector('.request-track-status');
      try {
        await navigator.clipboard.writeText(`${primaryArtist(track.artist)} — ${track.title}`);
        if (status) status.textContent = bt('requestCopied');
      } catch { if (status) status.textContent = bt('requestOpen'); }
    });
  }
  function nextBlind() {
    blind.index += 1;
    if (blind.index >= blind.total) result(blindStage, blind.total === 25 ? t('blindPartyName') : 'Blind Test', blind.score, () => startBlind(blind.total), 'blind');
    else loadBlindRound();
  }
  async function loadBlindRound(attempt = 0) {
    stopBlindAudio();
    blind.locked = false;
    blind.roundJokerUsed = false;
    blind.firstPlayAt = 0;
    const track = blind.questions[blind.index];
    $('#blind-round').textContent = `${blind.index + 1} / ${blind.total}`;
    loading(blindStage, t('preparing'));
    try {
      blind.preview = await fetchPreview(track);
      blindAudio.src = blind.preview.url;
      // Préchargement des deux extraits suivants (cache mémoire + navigateur)
      [1, 2].forEach(offset => { const next = blind.questions[blind.index + offset]; if (next) fetchPreview(next).catch(() => {}); });
      blindAudio.load();
      const diff = BLIND_DIFFS[blind.diff];
      const qtype = blind.qtype === 'mix' ? sample(['title', 'artist', 'both'], 1)[0] : blind.qtype;
      blind.currentQtype = qtype;
      const answers = blindAnswers(track, qtype);
      const correctLabel = blindAnswerLabel(track, qtype);
      const ask = qtype === 'artist' ? bt('askArtist') : qtype === 'both' ? bt('askBoth') : bt('askTitle');
      const jokerBtn = (id, key) => `<button class="joker-btn" type="button" data-joker="${id}" ${blind.jokers[id] > 0 ? '' : 'disabled'}>${escapeHtml(bt(key))} <span class="joker-count">×${blind.jokers[id]}</span></button>`;
      blindStage.innerHTML = `<div class="question-wrap">${progressHtml(blind.index + 1, blind.total, blind.score, blind.combo)}<span class="question-label">${escapeHtml(t('clip', { number: blind.index + 1 }))} · ${escapeHtml(bt(diff.labelKey))}${blind.pack !== 'all' ? ' · ' + escapeHtml(bt(BLIND_PACKS[blind.pack].labelKey)) : ''}</span>${jayaHost(blind.diff === 'jaya' ? bt('clipIntro') : ask)}<button class="audio-action" type="button">${escapeHtml(t('listen'))}</button><div class="blind-jokers" role="group" aria-label="${escapeHtml(bt('jokers'))}">${jokerBtn('replay', 'jokerReplay')}${jokerBtn('fifty', 'jokerFifty')}${jokerBtn('artist', 'jokerArtist')}${jokerBtn('decade', 'jokerDecade')}</div><p class="blind-hint" aria-live="polite"></p><div class="answers">${answers.map(answer => `<button class="answer-btn locked-wait" type="button" disabled data-answer="${escapeHtml(answer)}">${escapeHtml(answer)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
      const play = blindStage.querySelector('.audio-action');
      const hint = blindStage.querySelector('.blind-hint');
      let timerStarted = false;
      let clipEnded = false;
      const answerWindow = diff.clip + 7;
      const startBlindTimer = () => {
        if (timerStarted) return;
        timerStarted = true;
        startQuestionTimer(blindStage, () => {
          stopBlindAudio();
          blind.combo = 0; gameHistory.blind.push({ correct: false, label: `${track.artist} — ${track.title}` });
          timeoutRound(blindStage, blind, item => item.dataset.answer === correctLabel, bt('timeUp') + ' ' + t('wasTrack', { artist: track.artist, title: track.title }), nextBlind);
          revealBlind(track, null);
        }, answerWindow);
      };
      const playClip = async (fromStart) => {
        if (fromStart) blindAudio.currentTime = 0;
        await blindAudio.play();
        if (!blind.firstPlayAt) blind.firstPlayAt = Date.now();
        blindStage.querySelectorAll('.answer-btn:not(.eliminated)').forEach(b => { b.disabled = false; b.classList.remove('locked-wait'); });
        startBlindTimer();
        play.textContent = t('pause');
        play.classList.add('playing');
      };
      play.addEventListener('click', async () => {
        try {
          if (!blindAudio.paused) {
            blindAudio.pause();
            play.textContent = t('listenAgain');
            play.classList.remove('playing');
          } else if (clipEnded) {
            useJoker('replay');
          } else {
            await playClip(blindAudio.ended || blindAudio.currentTime >= diff.clip);
          }
        } catch { blindStage.querySelector('.feedback').textContent = t('audioError'); }
      });
      const markClipEnded = () => {
        clipEnded = true;
        play.textContent = bt('jokerReplay');
        play.classList.remove('playing');
      };
      blindAudio.onended = markClipEnded;
      blindAudio.ontimeupdate = () => {
        if (blindAudio.currentTime >= diff.clip) { blindAudio.pause(); markClipEnded(); }
      };
      function refreshJokers() {
        blindStage.querySelectorAll('[data-joker]').forEach(btn => {
          const id = btn.dataset.joker;
          btn.disabled = blind.jokers[id] <= 0 || blind.locked;
          const count = btn.querySelector('.joker-count');
          if (count) count.textContent = '×' + blind.jokers[id];
        });
      }
      async function useJoker(id) {
        if (blind.locked) return;
        if (blind.jokers[id] <= 0) { hint.textContent = bt('noJoker'); return; }
        if (id === 'replay' && !clipEnded && !blind.firstPlayAt) return;
        blind.jokers[id] -= 1;
        blind.roundJokerUsed = true;
        refreshJokers();
        if (id === 'replay') {
          clipEnded = false;
          try { await playClip(true); hint.textContent = bt('replayUsed'); } catch { hint.textContent = t('audioError'); }
        } else if (id === 'fifty') {
          const wrong = shuffle([...blindStage.querySelectorAll('.answer-btn')].filter(b => b.dataset.answer !== correctLabel && !b.classList.contains('eliminated')));
          wrong.slice(0, 2).forEach(b => { b.classList.add('eliminated'); b.disabled = true; });
        } else if (id === 'artist') {
          hint.textContent = bt('hintArtist', { letter: primaryArtist(track.artist).charAt(0).toUpperCase() });
        } else if (id === 'decade') {
          hint.textContent = bt('hintDecade', { decade: decadeLabel(decadeOf(track)) });
        }
      }
      blindStage.querySelectorAll('[data-joker]').forEach(btn => btn.addEventListener('click', () => useJoker(btn.dataset.joker)));
      blindStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => answerBlind(button, track, correctLabel)));
    } catch {
      // Extrait invalide ou indisponible : remplacement automatique (3 essais), puis choix manuel
      const replacement = sample(blindBank.filter(item => !blind.questions.includes(item)), 1)[0];
      if (attempt < 3 && replacement) {
        blind.questions[blind.index] = replacement;
        loadBlindRound(attempt + 1);
        return;
      }
      blindStage.innerHTML = `<div class="question-wrap"><h3 class="question-title">${escapeHtml(t('unavailable'))}</h3><p class="result-text">${escapeHtml(t('replaced'))}</p><button class="primary-action" type="button">${escapeHtml(t('tryAnother'))}</button></div>`;
      blindStage.querySelector('button').addEventListener('click', () => {
        blind.questions[blind.index] = replacement || sample(blindBank, 1)[0];
        loadBlindRound();
      });
    }
  }

  function answerBlind(button, track, correctLabel) {
    if (blind.locked) return;
    stopQuestionTimer();
    blind.locked = true;
    stopBlindAudio();
    const correct = button.dataset.answer === correctLabel;
    blind.combo = correct ? blind.combo + 1 : 0;
    gameHistory.blind.push({ correct, label: `${track.artist} — ${track.title}` });
    let points = null;
    if (correct) {
      const diff = BLIND_DIFFS[blind.diff];
      const answerWindow = diff.clip + 7;
      const elapsed = blind.firstPlayAt ? (Date.now() - blind.firstPlayAt) / 1000 : answerWindow;
      let speed = Math.round(50 * Math.max(0, Math.min(1, 1 - elapsed / answerWindow)));
      if (blind.roundJokerUsed) speed = Math.round(speed / 2);
      points = {
        base: 100,
        speed,
        combo: Math.min(50, Math.max(0, (blind.combo - 1) * 10)),
        diff: diff.bonus,
        qtype: blind.currentQtype === 'both' ? 25 : blind.currentQtype === 'artist' ? 10 : 0
      };
      points.total = points.base + points.speed + points.combo + points.diff + points.qtype;
      blind.score += points.total;
    }
    $('#blind-score').textContent = `${blind.score} pts`;
    blindStage.querySelectorAll('.answer-btn').forEach(item => {
      item.disabled = true;
      if (item.dataset.answer === correctLabel) item.classList.add('correct');
    });
    blindStage.querySelectorAll('[data-joker]').forEach(btn => { btn.disabled = true; });
    if (!correct) button.classList.add('wrong');
    const feedback = blindStage.querySelector('.feedback');
    feedback.className = `feedback ${correct ? 'good' : 'bad'}`;
    feedback.textContent = correct ? t('correctTrack', { artist: track.artist, title: track.title }) : t('wasTrack', { artist: track.artist, title: track.title });
    setJayaReaction(blindStage, correct, blind.combo);
    revealBlind(track, points);
    addNextButton(blindStage.querySelector('.question-wrap'), nextBlind);
  }

  // Hit ou Intox
  const intox = { questions: [], index: 0, score: 0, locked: false, combo: 0, level: 'facile' };
  const intoxStage = $('#intox-stage');
  function startIntox() {
    if (!ensureProfile()) return;
    intox.level = editorialSettings.intox;
    intox.questions = drawEditorialMix('intox', hitIntoxBank, editorialIntoxBank);
    intox.index = 0;
    intox.score = 0;
    intox.combo = 0;
    gameHistory.intox = [];
    $('#intox-score').textContent = '0 pts';
    showIntoxRound();
  }
  function showIntoxRound() {
    intox.locked = false;
    const question = intox.questions[intox.index];
    $('#intox-round').textContent = `${intox.index + 1} / ${ROUNDS}`;
    intoxStage.innerHTML = `<div class="question-wrap">${progressHtml(intox.index + 1, ROUNDS, intox.score, intox.combo)}<span class="question-label">${escapeHtml(t('statement', { number: intox.index + 1 }))}${edBadge(question)}</span>${jayaHost(question.text)}<div class="answers"><button class="answer-btn" type="button" data-value="true">${escapeHtml(t('hitTrue'))}</button><button class="answer-btn" type="button" data-value="false">${escapeHtml(t('intoxFalse'))}</button></div><p class="feedback" aria-live="polite"></p></div>`;
    intoxStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => answerIntox(button, question)));
    startQuestionTimer(intoxStage, () => { intox.combo = 0; gameHistory.intox.push({ correct: false, label: question.detail || question.text }); timeoutRound(intoxStage, intox, item => (item.dataset.value === 'true') === question.answer, ed('timeUp') + ' ' + question.detail, () => {
      intox.index += 1;
      if (intox.index >= ROUNDS) result(intoxStage, t('intoxGameName'), intox.score, startIntox, 'intox');
      else showIntoxRound();
    }); }, ED_LEVELS[intox.level].seconds);
  }
  function answerIntox(button, question) {
    if (intox.locked) return;
    stopQuestionTimer();
    intox.locked = true;
    const correct = (button.dataset.value === 'true') === question.answer;
    intox.combo = correct ? intox.combo + 1 : 0;
    gameHistory.intox.push({ correct, label: question.detail || question.text });
    if (correct) intox.score += ED_LEVELS[intox.level].points;
    $('#intox-score').textContent = `${intox.score} pts`;
    intoxStage.querySelectorAll('.answer-btn').forEach(item => {
      item.disabled = true;
      if ((item.dataset.value === 'true') === question.answer) item.classList.add('correct');
    });
    if (!correct) button.classList.add('wrong');
    const feedback = intoxStage.querySelector('.feedback');
    feedback.className = `feedback ${correct ? 'good' : 'bad'}`;
    feedback.innerHTML = escapeHtml(correct ? t('wellDone') : t('missed')) + (question.editorial ? edExplain(question) : ' ' + escapeHtml(question.detail || ''));
    setJayaReaction(intoxStage, correct, intox.combo);
    addNextButton(intoxStage.querySelector('.question-wrap'), () => {
      intox.index += 1;
      if (intox.index >= ROUNDS) result(intoxStage, t('intoxGameName'), intox.score, startIntox, 'intox');
      else showIntoxRound();
    });
  }

  // TechnoQuiz
  const quiz = { questions: [], index: 0, score: 0, locked: false, combo: 0, level: 'facile' };
  const quizStage = $('#quiz-stage');
  function startQuiz() {
    if (!ensureProfile()) return;
    quiz.level = editorialSettings.quiz;
    quiz.questions = drawEditorialMix('quiz', technoQuizBank, editorialQuizBank);
    quiz.index = 0;
    quiz.score = 0;
    quiz.combo = 0;
    gameHistory.quiz = [];
    $('#quiz-score').textContent = '0 pts';
    showQuizRound();
  }
  function showQuizRound() {
    quiz.locked = false;
    const question = quiz.questions[quiz.index];
    $('#quiz-round').textContent = `${quiz.index + 1} / ${ROUNDS}`;
    quizStage.innerHTML = `<div class="question-wrap">${progressHtml(quiz.index + 1, ROUNDS, quiz.score, quiz.combo)}<span class="question-label">${escapeHtml(t('question', { number: quiz.index + 1 }))}${edBadge(question)}</span>${jayaHost(question.text)}${question.cover ? `<div class="ed-cover" aria-label="${escapeHtml(ed('coverLoading'))}"><span class="ed-cover-wait">${escapeHtml(ed('coverLoading'))}</span></div>` : ''}<div class="answers">${question.answers.map((answer, index) => `<button class="answer-btn" type="button" data-index="${index}">${escapeHtml(answer)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
    if (question.cover) {
      const coverBox = quizStage.querySelector('.ed-cover');
      fetchPreview(question.cover).then(preview => {
        if (!coverBox.isConnected || !preview.artwork) throw new Error('cover');
        coverBox.innerHTML = `<img src="${escapeHtml(preview.artwork)}" alt="" loading="lazy">`;
      }).catch(() => { if (coverBox.isConnected) coverBox.innerHTML = `<span class="ed-cover-wait">${escapeHtml(ed('coverHint').replace('{artist}', question.cover.artist))}</span>`; });
    }
    quizStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => answerQuiz(button, question)));
    startQuestionTimer(quizStage, () => { quiz.combo = 0; gameHistory.quiz.push({ correct: false, label: question.answers[question.correct] }); quizStage.querySelector('.ed-cover')?.classList.add('revealed'); timeoutRound(quizStage, quiz, item => Number(item.dataset.index) === question.correct, ed('timeUp') + ' ' + t('rightAnswer', { answer: question.answers[question.correct] }) + (question.detail ? ' ' + question.detail : ''), () => {
      quiz.index += 1;
      if (quiz.index >= ROUNDS) result(quizStage, 'TechnoQuiz', quiz.score, startQuiz, 'quiz');
      else showQuizRound();
    }); }, ED_LEVELS[quiz.level].seconds);
  }
  function answerQuiz(button, question) {
    if (quiz.locked) return;
    stopQuestionTimer();
    quiz.locked = true;
    const chosen = Number(button.dataset.index);
    const correct = chosen === question.correct;
    quiz.combo = correct ? quiz.combo + 1 : 0;
    gameHistory.quiz.push({ correct, label: question.answers[question.correct] });
    if (correct) quiz.score += ED_LEVELS[quiz.level].points;
    $('#quiz-score').textContent = `${quiz.score} pts`;
    quizStage.querySelectorAll('.answer-btn').forEach(item => {
      item.disabled = true;
      if (Number(item.dataset.index) === question.correct) item.classList.add('correct');
    });
    if (!correct) button.classList.add('wrong');
    const feedback = quizStage.querySelector('.feedback');
    feedback.className = `feedback ${correct ? 'good' : 'bad'}`;
    quizStage.querySelector('.ed-cover')?.classList.add('revealed');
    feedback.innerHTML = escapeHtml(correct ? t('goodAnswer') : t('rightAnswer', { answer: question.answers[question.correct] })) + edExplain(question);
    setJayaReaction(quizStage, correct, quiz.combo);
    addNextButton(quizStage.querySelector('.question-wrap'), () => {
      quiz.index += 1;
      if (quiz.index >= ROUNDS) result(quizStage, 'TechnoQuiz', quiz.score, startQuiz, 'quiz');
      else showQuizRound();
    });
  }

  function addNextButton(container, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary-action next-action';
    button.textContent = t('next');
    button.addEventListener('click', action, { once: true });
    container.appendChild(button);
  }

  const gameLanguagePicker = $('#game-language');
  if (gameLanguagePicker) {
    gameLanguagePicker.addEventListener('change', event => {
      const next = SUPPORTED_REGIONS.includes(event.target.value) ? event.target.value : 'fr';
      localStorage.setItem('technorizon-games-lang', next);
      window.location.reload();
    });
  }
  const themeToggle = $('#games-theme-toggle');
  const renderThemeToggle = () => {
    const bose = document.documentElement.dataset.gamesTheme === 'bose';
    if (themeToggle) { themeToggle.textContent = bose ? 'Bose' : 'Premium'; themeToggle.setAttribute('aria-pressed', String(bose)); }
  };
  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.gamesTheme === 'bose' ? 'premium' : 'bose';
    document.documentElement.dataset.gamesTheme = next;
    try { localStorage.setItem('technorizon-games-theme', next); } catch {}
    renderThemeToggle();
  });
  renderThemeToggle();
  $('#play-now')?.addEventListener('click', () => {
    document.querySelector('.game-tab[data-game="blind"]')?.click();
    $('#game-blind')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    startBlind(5);
  });

  // Chantier 2 : grandes cartes d'accueil de la Game Zone
  document.querySelectorAll('[data-home-game]').forEach(card => {
    card.addEventListener('click', () => {
      const game = card.dataset.homeGame;
      if (game === 'defi') {
        document.querySelector('.game-tab[data-game="daily"]')?.click();
        $('#game-daily')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (typeof renderDailyIntro === 'function') renderDailyIntro();
        return;
      }
      document.querySelector(`.game-tab[data-game="${game}"]`)?.click();
      $(`#game-${game}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  // ===== Chantier 4 : Défi du jour, ligue hebdomadaire, ères, objectifs =====
  // Même défi pour tous : génération déterministe depuis la date Europe/Paris.
  // Aucune donnée inventée : si la migration Supabase n'est pas encore appliquée,
  // les scores sont mis en file locale et renvoyés automatiquement plus tard.
  const DAILY_COPY = {
    fr: { title:'Défi du jour', lead:'5 questions, les mêmes pour tous aujourd’hui : 3 Blind Test, 1 TechnoQuiz, 1 Hit ou Intox. Un seul essai compté par jour, score comparable pour le podium et la ligue de la semaine.',
      start:'🏆 Jouer le défi du jour', replayFun:'Rejouer pour le plaisir (non compté)', already:'Tu as déjà relevé le défi aujourd’hui : {score} pts. Reviens demain pour le nouveau défi !',
      jayaAnnounce:'Voici le défi du {date} ! 5 questions, les mêmes pour tout le monde. À toi de monter sur le podium 🏆',
      podium:'Podium du jour', podiumEmpty:'Aucun score au podium pour le moment : sois le premier !', podiumPending:'Podium en attente d’activation du classement du jour. Ton score est conservé sur ton appareil et sera envoyé automatiquement.',
      league:'Ligue de la semaine', leagueNote:'Somme des défis du jour, du lundi au dimanche. Remise à zéro chaque lundi.',
      dailyBoard:'🏆 Défi du jour', leagueBoard:'📅 Ligue de la semaine',
      objectives:'Objectifs du jour', objThree:'Terminer les trois jeux (Blind Test, Hit ou Intox, TechnoQuiz)', objRecord:'Battre un de tes records', objTop10:'Entrer dans le Top 10 du défi du jour',
      freezeReady:'🛡️ Protection de série disponible : un jour manqué cette semaine ne cassera pas ta série.', freezeUsed:'🛡️ Protection de série utilisée cette semaine.', freezeSaved:'Ta protection de série a sauvé ta série ! 🛡️',
      eraTitle:'Classements par époque', eraNote:'Meilleur score par joueur, pour le jeu et l’époque choisis. Les anciens classements généraux sont conservés.',
      eraPending:'Classement par époque en attente d’activation. Tes scores généraux continuent d’être enregistrés.',
      savedPending:'Score conservé sur ton appareil : il sera envoyé au classement dès son activation, rien n’est perdu.',
      rankLine:'🏁 Ta position du jour : {rank}e · {score} pts', questionBlind:'Blind Test du défi', questionQuiz:'TechnoQuiz du défi', questionIntox:'Hit ou Intox du défi' },
    en: { title:'Daily Challenge', lead:'5 questions, the same for everyone today: 3 Blind Test, 1 TechnoQuiz, 1 Hit or Myth. One counted attempt per day, comparable score for the podium and weekly league.',
      start:'🏆 Play today’s challenge', replayFun:'Play again for fun (not counted)', already:'You already played today’s challenge: {score} pts. Come back tomorrow!',
      jayaAnnounce:'Here is the {date} challenge! 5 questions, the same for everyone. Climb onto the podium 🏆',
      podium:'Today’s podium', podiumEmpty:'No podium score yet: be the first!', podiumPending:'Podium waiting for the daily leaderboard activation. Your score is kept on your device and will be sent automatically.',
      league:'Weekly league', leagueNote:'Sum of daily challenges, Monday to Sunday. Reset every Monday.',
      dailyBoard:'🏆 Daily Challenge', leagueBoard:'📅 Weekly league',
      objectives:'Today’s goals', objThree:'Finish all three games (Blind Test, Hit or Myth, TechnoQuiz)', objRecord:'Beat one of your records', objTop10:'Reach the Daily Challenge Top 10',
      freezeReady:'🛡️ Streak protection available: one missed day this week will not break your streak.', freezeUsed:'🛡️ Streak protection used this week.', freezeSaved:'Your streak protection saved your streak! 🛡️',
      eraTitle:'Era leaderboards', eraNote:'Best score per player for the chosen game and era. Existing overall leaderboards are kept.',
      eraPending:'Era leaderboard waiting for activation. Your overall scores keep being saved.',
      savedPending:'Score kept on your device: it will be sent to the leaderboard once activated, nothing is lost.',
      rankLine:'🏁 Your rank today: #{rank} · {score} pts', questionBlind:'Challenge Blind Test', questionQuiz:'Challenge TechnoQuiz', questionIntox:'Challenge Hit or Myth' }
  };
  const dc = (key, vars = {}) => ((DAILY_COPY[lang] || DAILY_COPY.en)[key] || key).replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '');
  const PENDING_KEY = 'technorizon-games-pending-v1';
  function pendingQueue() { try { const q = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); return Array.isArray(q) ? q : []; } catch { return []; } }
  function queuePendingScore(item) {
    try {
      const q = pendingQueue().filter(entry => JSON.stringify(entry) !== JSON.stringify(item));
      q.push(item);
      localStorage.setItem(PENDING_KEY, JSON.stringify(q.slice(-50)));
    } catch {}
  }
  async function flushPendingScores() {
    const queue = pendingQueue();
    if (!queue.length) return;
    const remaining = [];
    for (const item of queue) {
      try {
        const enriched = item && item.name && !item.playerCode ? { ...item, playerCode: ensurePlayerCode(), eventId: item.eventId || newScoreEventId() } : item;
        const response = await fetch('/api/game-leaderboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enriched) });
        if (!response.ok) remaining.push(item);
      } catch { remaining.push(item); }
    }
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(remaining)); } catch {}
    if (remaining.length < queue.length) { loadOnlineRankings(); loadDailyBoards(); }
  }
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(seed) {
    return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const seededShuffle = (list, rng) => { const copy = [...list]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; };
  function seededQuestions(seedKey) {
    const rng = mulberry32(xmur3('technorizon-' + seedKey + '-v1')());
    const shuffled = seededShuffle(blindBank, rng);
    const blindTracksPicked = [];
    const usedTitles = new Set();
    for (const track of shuffled) {
      if (blindTracksPicked.length >= 3) break;
      const key = normKey(track.title);
      if (usedTitles.has(key)) continue;
      usedTitles.add(key); blindTracksPicked.push(track);
    }
    const rest = shuffled.filter(track => !blindTracksPicked.includes(track));
    const quizTrack = rest[0];
    const intoxTrack = rest[1];
    const wrongIntoxArtist = rest[2] ? primaryArtist(rest[2].artist) : 'Technorizon';
    const intoxIsTrue = rng() < 0.5;
    const blindQuestion = (track, qtype) => {
      const correct = blindAnswerLabel(track, qtype);
      const seen = new Set([normKey(correct), normKey(track.title), normKey(primaryArtist(track.artist))]);
      const alternatives = [];
      for (const item of seededShuffle(blindBank, rng)) {
        if (alternatives.length >= 3) break;
        if (item.id === track.id) continue;
        const label = blindAnswerLabel(item, qtype);
        if (seen.has(normKey(label))) continue;
        if (qtype !== 'title' && normKey(primaryArtist(item.artist)) === normKey(primaryArtist(track.artist))) continue;
        seen.add(normKey(label)); alternatives.push(label);
      }
      return { type: 'blind', track, qtype, correct, answers: seededShuffle([correct, ...alternatives], rng) };
    };
    const quizAlternatives = [];
    const quizSeen = new Set([normKey(primaryArtist(quizTrack.artist))]);
    for (const item of seededShuffle(blindBank, rng)) {
      if (quizAlternatives.length >= 3) break;
      const label = primaryArtist(item.artist);
      if (quizSeen.has(normKey(label))) continue;
      quizSeen.add(normKey(label)); quizAlternatives.push(label);
    }
    return [
      blindQuestion(blindTracksPicked[0], 'title'),
      { type: 'quiz', track: quizTrack, text: `Qui interprète « ${quizTrack.title} » ?`, correct: primaryArtist(quizTrack.artist), answers: seededShuffle([primaryArtist(quizTrack.artist), ...quizAlternatives], rng) },
      blindQuestion(blindTracksPicked[1], 'artist'),
      { type: 'intox', track: intoxTrack, text: `« ${intoxTrack.title} » est interprété par ${intoxIsTrue ? intoxTrack.artist : wrongIntoxArtist}.`, correct: intoxIsTrue ? 'true' : 'false',
        detail: intoxIsTrue ? `Exact : « ${intoxTrack.title} » est bien interprété par ${intoxTrack.artist}.` : `Intox : « ${intoxTrack.title} » est interprété par ${intoxTrack.artist}.` },
      blindQuestion(blindTracksPicked[2], 'both')
    ];
  }
  const dailyQuestions = date => seededQuestions('daily-' + date);
  const daily = { date: '', questions: [], index: 0, score: 0, combo: 0, locked: false, counted: true, firstPlayAt: 0, history: [] };
  const dailyStage = $('#daily-stage');
  const dailyAudio = $('#daily-audio');
  function stopDailyAudio() { if (dailyAudio) { dailyAudio.pause(); dailyAudio.currentTime = 0; } }
  function dailyDateLabel(date) {
    try { return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(date + 'T12:00:00Z')); }
    catch { return date; }
  }
  function renderDailyIntro() {
    if (!dailyStage) return;
    const titleNode = $('#daily-title'); if (titleNode) titleNode.textContent = dc('title');
    const leadNode = document.querySelector('#game-daily .game-lead'); if (leadNode) leadNode.textContent = dc('lead');
    const date = today();
    const done = player.daily && player.daily.lastDate === date;
    const round = $('#daily-round'); if (round) round.textContent = done ? '5 / 5' : '0 / 5';
    const scoreNode = $('#daily-score'); if (scoreNode) scoreNode.textContent = (done ? player.daily.lastScore : 0) + ' pts';
    dailyStage.innerHTML = `${jayaHost(dc('jayaAnnounce', { date: dailyDateLabel(date) }))}
      <p class="result-text">${escapeHtml(dc('lead'))}</p>
      ${done ? `<p class="daily-already">${escapeHtml(dc('already', { score: player.daily.lastScore }))}</p>` : ''}
      <button class="primary-action" id="daily-start" type="button">${escapeHtml(done ? dc('replayFun') : dc('start'))}</button>
      <div class="daily-podium"><h3>🏆 ${escapeHtml(dc('podium'))}</h3><ol id="daily-podium-list" class="ranking-list"></ol><p id="daily-podium-status" class="ranking-note" aria-live="polite"></p></div>`;
    $('#daily-start')?.addEventListener('click', () => startDaily(!done));
    loadDailyPodium();
  }
  async function fetchBoard(params) {
    const response = await fetch('/api/game-leaderboard?' + params, { cache: 'no-store' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { const error = new Error(data.error || 'leaderboard'); error.available = data.available; throw error; }
    return data;
  }
  function boardRows(list, rows, emptyText) {
    if (!list) return;
    list.innerHTML = rows.length ? rows.map(rankingRow).join('')
      : `<li><span class="ranking-rank">–</span><span class="ranking-name">${escapeHtml(emptyText)}</span><strong class="ranking-points">0 pt</strong></li>`;
  }
  async function loadDailyPodium() {
    const list = $('#daily-podium-list'); const status = $('#daily-podium-status');
    if (!list) return;
    try {
      const params = new URLSearchParams({ mode: 'daily', date: today(), limit: '3' });
      if (player.name) params.set('me', player.name);
      const data = await fetchBoard(params);
      boardRows(list, (data.items || []).slice(0, 3), dc('podiumEmpty'));
      if (status) status.textContent = data.me && data.me.rank ? dc('rankLine', { rank: data.me.rank, score: data.me.score }) : '';
      if (data.me && data.me.rank && data.me.rank <= 10) { ensureGoalsToday(); player.goals.top10 = true; saveState(); }
    } catch { boardRows(list, [], dc('podiumEmpty')); if (status) status.textContent = dc('podiumPending'); }
  }
  async function loadDailyBoards() {
    const dailyList = $('#ranking-daily'); const leagueList = $('#ranking-league');
    if (dailyList) {
      try {
        const params = new URLSearchParams({ mode: 'daily', date: today(), limit: '10' });
        if (player.name) params.set('me', player.name);
        const data = await fetchBoard(params);
        boardRows(dailyList, data.items || [], dc('podiumEmpty'));
      } catch { boardRows(dailyList, [], dc('podiumPending')); }
    }
    if (leagueList) {
      try {
        const params = new URLSearchParams({ mode: 'league', week: mondayOf(today()), limit: '10' });
        if (player.name) params.set('me', player.name);
        const data = await fetchBoard(params);
        boardRows(leagueList, data.items || [], dc('podiumEmpty'));
      } catch { boardRows(leagueList, [], dc('podiumPending')); }
    }
    loadEraBoard();
  }
  async function loadEraBoard() {
    const list = $('#ranking-era'); const status = $('#era-status');
    const gameSelect = $('#era-game'); const decadeSelect = $('#era-decade');
    if (!list || !gameSelect || !decadeSelect) return;
    try {
      const params = new URLSearchParams({ mode: 'era', game: gameSelect.value, era: decadeSelect.value, limit: '10' });
      if (player.name) params.set('me', player.name);
      const data = await fetchBoard(params);
      boardRows(list, data.items || [], dc('podiumEmpty'));
      if (status) status.textContent = dc('eraNote');
    } catch { boardRows(list, [], dc('eraPending')); if (status) status.textContent = dc('eraPending'); }
  }
  $('#era-game')?.addEventListener('change', loadEraBoard);
  $('#era-decade')?.addEventListener('change', loadEraBoard);
  function ensureGoalsToday() {
    const date = today();
    if (!player.goals || player.goals.date !== date) player.goals = { date, games: {}, record: false, top10: false };
    return player.goals;
  }
  function renderObjectives() {
    const node = $('#daily-objectives');
    if (node) {
      const goals = ensureGoalsToday();
      const three = ['blind', 'intox', 'quiz'].every(key => goals.games && goals.games[key]);
      const line = (done, key) => `<li class="${done ? 'is-done' : ''}"><span aria-hidden="true">${done ? '✅' : '⬜'}</span>${escapeHtml(dc(key))}</li>`;
      node.innerHTML = `<span class="eyebrow">${escapeHtml(dc('objectives'))}</span><ul class="objectives-list">${line(three, 'objThree')}${line(Boolean(goals.record), 'objRecord')}${line(Boolean(goals.top10), 'objTop10')}</ul>`;
    }
    const freeze = $('#streak-freeze');
    if (freeze) freeze.textContent = (player.streakFreeze || 0) > 0 ? dc('freezeReady') : dc('freezeUsed');
  }
  async function submitDailyScore(score, correct) {
    if (!player.name) return false;
    const payload = { mode: 'daily', name: player.name, score, correct, date: daily.date, playerCode: ensurePlayerCode(), eventId: newScoreEventId() };
    try {
      const response = await fetch('/api/game-leaderboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('daily');
      loadDailyBoards(); loadDailyPodium();
      return true;
    } catch { queuePendingScore(payload); return false; }
  }
  function startDaily(counted = true) {
    stopDailyAudio(); stopBlindAudio();
    daily.date = today();
    daily.questions = dailyQuestions(daily.date);
    daily.index = 0; daily.score = 0; daily.combo = 0; daily.locked = false;
    daily.counted = counted; daily.history = [];
    gameHistory.daily = daily.history;
    const scoreNode = $('#daily-score'); if (scoreNode) scoreNode.textContent = '0 pts';
    showDailyRound();
  }
  function dailyNext() {
    daily.index += 1;
    if (daily.index >= daily.questions.length) finishDaily();
    else showDailyRound();
  }
  function dailyAnswerFeedback(correct, label, detail, points) {
    daily.combo = correct ? daily.combo + 1 : 0;
    if (correct) daily.score += points;
    daily.history.push({ correct, label });
    const scoreNode = $('#daily-score'); if (scoreNode) scoreNode.textContent = daily.score + ' pts';
    const feedback = dailyStage.querySelector('.feedback');
    if (feedback) { feedback.className = 'feedback ' + (correct ? 'good' : 'bad'); feedback.textContent = detail + (correct ? ` · +${points} pts` : ''); }
    setJayaReaction(dailyStage, correct, daily.combo);
    addNextButton(dailyStage.querySelector('.question-wrap'), dailyNext);
  }
  async function showDailyRound() {
    daily.locked = false; daily.firstPlayAt = 0;
    const question = daily.questions[daily.index];
    const round = $('#daily-round'); if (round) round.textContent = `${daily.index + 1} / 5`;
    const kindKey = question.type === 'blind' ? 'questionBlind' : question.type === 'quiz' ? 'questionQuiz' : 'questionIntox';
    if (question.type !== 'blind') {
      const answers = question.type === 'intox'
        ? [{ value: 'true', label: t('hitTrue') }, { value: 'false', label: t('intoxFalse') }]
        : question.answers.map(answer => ({ value: answer, label: answer }));
      dailyStage.innerHTML = `<div class="question-wrap">${progressHtml(daily.index + 1, 5, daily.score, daily.combo)}<span class="question-label">${escapeHtml(dc(kindKey))} · ${daily.index + 1} / 5</span>${jayaHost(question.text)}<div class="answers">${answers.map(answer => `<button class="answer-btn" type="button" data-value="${escapeHtml(answer.value)}">${escapeHtml(answer.label)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
      dailyStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => {
        if (daily.locked) return;
        daily.locked = true; stopQuestionTimer();
        const correct = button.dataset.value === question.correct;
        dailyStage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.value === question.correct) item.classList.add('correct'); });
        if (!correct) button.classList.add('wrong');
        const detail = question.type === 'intox' ? question.detail : (correct ? t('goodAnswer') : t('rightAnswer', { answer: question.correct }));
        dailyAnswerFeedback(correct, question.type === 'intox' ? question.detail : `${question.track.artist} — ${question.track.title}`, detail, 100);
      }));
      startQuestionTimer(dailyStage, () => {
        if (daily.locked) return;
        daily.locked = true;
        dailyStage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.value === question.correct) item.classList.add('correct'); });
        dailyAnswerFeedback(false, question.type === 'intox' ? question.detail : `${question.track.artist} — ${question.track.title}`, bt('timeUp'), 0);
      }, 10);
      return;
    }
    loading(dailyStage, t('preparing'));
    try {
      const preview = await fetchPreview(question.track);
      dailyAudio.src = preview.url; dailyAudio.load();
      const ask = question.qtype === 'artist' ? bt('askArtist') : question.qtype === 'both' ? bt('askBoth') : bt('askTitle');
      dailyStage.innerHTML = `<div class="question-wrap">${progressHtml(daily.index + 1, 5, daily.score, daily.combo)}<span class="question-label">${escapeHtml(dc(kindKey))} · ${daily.index + 1} / 5 · ${escapeHtml(bt('diffFacile'))}</span>${jayaHost(ask)}<button class="audio-action" type="button">${escapeHtml(t('listen'))}</button><div class="answers">${question.answers.map(answer => `<button class="answer-btn locked-wait" type="button" disabled data-answer="${escapeHtml(answer)}">${escapeHtml(answer)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
      const play = dailyStage.querySelector('.audio-action');
      let timerStarted = false;
      const startTimer = () => {
        if (timerStarted) return; timerStarted = true;
        startQuestionTimer(dailyStage, () => {
          if (daily.locked) return;
          daily.locked = true; stopDailyAudio();
          dailyStage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.answer === question.correct) item.classList.add('correct'); });
          dailyAnswerFeedback(false, `${question.track.artist} — ${question.track.title}`, bt('timeUp') + ' ' + t('wasTrack', { artist: question.track.artist, title: question.track.title }), 0);
        }, 22);
      };
      play.addEventListener('click', async () => {
        try {
          if (!dailyAudio.paused) { dailyAudio.pause(); play.textContent = t('listenAgain'); play.classList.remove('playing'); return; }
          if (dailyAudio.ended || dailyAudio.currentTime >= 15) dailyAudio.currentTime = 0;
          await dailyAudio.play();
          if (!daily.firstPlayAt) daily.firstPlayAt = Date.now();
          dailyStage.querySelectorAll('.answer-btn').forEach(b => { b.disabled = false; b.classList.remove('locked-wait'); });
          startTimer();
          play.textContent = t('pause'); play.classList.add('playing');
        } catch { const f = dailyStage.querySelector('.feedback'); if (f) f.textContent = t('audioError'); }
      });
      dailyAudio.ontimeupdate = () => { if (dailyAudio.currentTime >= 15) { dailyAudio.pause(); play.textContent = t('listenAgain'); play.classList.remove('playing'); } };
      dailyStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => {
        if (daily.locked) return;
        daily.locked = true; stopQuestionTimer(); stopDailyAudio();
        const correct = button.dataset.answer === question.correct;
        const elapsed = daily.firstPlayAt ? (Date.now() - daily.firstPlayAt) / 1000 : 22;
        const speed = Math.round(50 * Math.max(0, Math.min(1, 1 - elapsed / 22)));
        dailyStage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.answer === question.correct) item.classList.add('correct'); });
        if (!correct) button.classList.add('wrong');
        dailyAnswerFeedback(correct, `${question.track.artist} — ${question.track.title}`,
          correct ? t('correctTrack', { artist: question.track.artist, title: question.track.title }) : t('wasTrack', { artist: question.track.artist, title: question.track.title }),
          100 + speed);
      }));
    } catch {
      // Extrait du défi indisponible : question remplacée par une question quiz
      // sur le même titre, pour que le défi reste jouable et comparable en score.
      daily.questions[daily.index] = { type: 'quiz', track: question.track, text: `Qui interprète « ${question.track.title} » ?`, correct: primaryArtist(question.track.artist),
        answers: seededShuffle([primaryArtist(question.track.artist), ...daily.questions.filter(q => q.track && q.track.id !== question.track.id).map(q => primaryArtist(q.track.artist))].slice(0, 4), mulberry32(xmur3(daily.date + '-fallback-' + daily.index)())) };
      showDailyRound();
    }
  }
  function finishDaily() {
    stopDailyAudio(); stopQuestionTimer();
    const correctCount = daily.history.filter(item => item.correct).length;
    let bestCombo = 0; let run = 0;
    daily.history.forEach(item => { run = item.correct ? run + 1 : 0; bestCombo = Math.max(bestCombo, run); });
    let completed = false; let outcome = null; let submitted = null;
    const finish = async () => {
      if (completed || !daily.counted) return;
      if (!player.name) return;
      completed = true;
      player.daily = player.daily || { lastDate: '', lastScore: 0, count: 0, best: 0 };
      player.daily.lastDate = daily.date;
      player.daily.lastScore = daily.score;
      player.daily.count = (player.daily.count || 0) + 1;
      player.daily.best = Math.max(player.daily.best || 0, daily.score);
      outcome = completeGame(dc('title'), daily.score, { correct: correctCount, total: 5, bestCombo, historyKey: 'daily', era: 'all' });
      submitted = await submitDailyScore(daily.score, correctCount);
      const status = dailyStage.querySelector('.daily-submit-status');
      if (status) status.textContent = submitted ? '' : dc('savedPending');
      const unlocks = dailyStage.querySelector('.result-unlocks');
      if (unlocks) unlocks.innerHTML = unlocksHtml(outcome);
      renderDailyIntroPodiumOnly();
    };
    const recap = daily.history.map(item => `<li class="${item.correct ? 'ok' : ''}">${item.correct ? '✅' : '❌'} ${escapeHtml(item.label)}</li>`).join('');
    dailyStage.innerHTML = `${jayaHost(jayaFinalMessage(correctCount, 5), 'finish')}
      <div class="result-score">${daily.score}</div>
      <h3 class="result-title">${escapeHtml(dc('title'))} · ${escapeHtml(dailyDateLabel(daily.date))}</h3>
      <p class="result-text">${daily.counted ? (player.name ? escapeHtml(t('added', { name: player.name })) : escapeHtml(t('yourNickname'))) : escapeHtml(dc('already', { score: player.daily ? player.daily.lastScore : daily.score }))}</p>
      ${daily.counted && !player.name ? `<form class="result-name-form"><input maxlength="18" autocomplete="nickname" placeholder="${escapeHtml(t('nickname'))}" aria-label="${escapeHtml(t('yourNickname'))}"><button class="primary-action" type="submit">${escapeHtml(t('saveScore'))}</button></form>` : ''}
      <div class="result-unlocks"></div>
      <p class="daily-submit-status share-game-status" aria-live="polite"></p>
      ${recap ? `<h4>${escapeHtml(t('recap'))}</h4><ol class="result-recap">${recap}</ol>` : ''}
      <div class="daily-podium"><h3>🏆 ${escapeHtml(dc('podium'))}</h3><ol id="daily-podium-list" class="ranking-list"></ol><p id="daily-podium-status" class="ranking-note" aria-live="polite"></p></div>
      <div class="result-actions">
        <button class="primary-action" data-action="share" type="button">${escapeHtml(t('shareScore'))}</button>
        <button class="secondary-action" data-action="image" type="button">${escapeHtml(gz('imageFacebook'))}</button>
        <a class="secondary-action" href="/" target="_blank" rel="noopener">${escapeHtml(t('listenRadio'))}</a>
      </div>
      <p class="share-game-status" aria-live="polite"></p>`;
    const renderDailyIntroPodiumOnly = () => loadDailyPodium();
    dailyStage.querySelector('[data-action="share"]').addEventListener('click', async () => {
      const url = 'https://www.technorizon.fr/jeux-musicaux.html';
      const text = t('scoreShareText', { score: daily.score, game: dc('title') });
      const status = dailyStage.querySelector('.share-game-status');
      try {
        if (navigator.share) await navigator.share({ title: 'Technorizon – Game Zone', text, url });
        else { await navigator.clipboard.writeText(text + ' ' + url); if (status) status.textContent = 'Score copié ✓'; }
      } catch (e) { if (e && e.name !== 'AbortError' && status) status.textContent = text + ' ' + url; }
    });
    dailyStage.querySelector('[data-action="image"]').addEventListener('click', async event => {
      const status = dailyStage.querySelector('.share-game-status');
      event.currentTarget.disabled = true;
      try { await shareResultImage(dc('title'), daily.score, status); }
      finally { event.currentTarget.disabled = false; }
    });
    const form = dailyStage.querySelector('.result-name-form');
    if (form) form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('input');
      const checked = validatePlayerName(input.value);
      if (!checked.ok) { input.setCustomValidity(checked.error); input.reportValidity(); return; }
      input.setCustomValidity('');
      player.name = checked.name; ensurePlayerCode(); saveState(); form.remove(); finish();
    });
    finish();
    loadDailyPodium();
  }
  document.querySelectorAll('.game-tab').forEach(tab => tab.addEventListener('click', () => { if (tab.dataset.game !== 'daily') stopDailyAudio(); }));

  // ===== Chantier 5 : Duels entre amis (asynchrone par lien) et Mode soirée =====
  // Aucun temps réel. Le lien de duel est autonome (graine + score du créateur
  // encodés dans le fragment d'URL, jamais envoyé au serveur par le navigateur) :
  // l'ami joue exactement les mêmes questions déterministes, même avant
  // l'activation de la migration Supabase chantier 5. Quand le serveur est
  // actif, le duel y est aussi enregistré : le premier résultat d'adversaire
  // fait foi, le créateur ne peut pas être son propre adversaire, expiration
  // 30 jours. Sans serveur, les enregistrements partent en file locale et
  // sont renvoyés automatiquement, aucun score perdu. Identité par pseudo
  // seul, comme le reste de la Game Zone : le score du lien est déclaratif
  // tant que le serveur ne l'a pas confirmé, c'est dit honnêtement au joueur.
  const DUEL_COPY = {
    fr: { duelTitle:'Duel entre amis', duelLead:'5 questions, les mêmes pour toi et ton ami : 3 Blind Test, 1 TechnoQuiz, 1 Hit ou Intox. Tu joues, tu envoies ton lien, ton ami joue les mêmes questions quand il veut. Aucun temps réel, chacun à son rythme.',
      create:'⚔️ Créer un duel et jouer', createNote:'Ton score part dans le lien : ton ami devra faire mieux sur les mêmes questions.',
      pasteLabel:'Tu as reçu un lien de duel ?', pastePlaceholder:'Colle le lien de duel ici', pasteBtn:'Ouvrir ce duel', pasteBad:'Ce lien de duel est illisible. Vérifie que tu l’as copié en entier.',
      stats:'Tes duels : {created} créé(s) · {played} relevé(s) · {wins} victoire(s)',
      challengeFrom:'{name} te défie sur Technorizon !', challengeScore:'Score à battre : {score} pts ({correct} / 5 bonnes réponses), sur les mêmes 5 questions.',
      challengeJaya:'{name} a marqué {score} pts. Même défi, mêmes questions : à toi de faire mieux, je compte les points ⚔️',
      playDuel:'⚔️ Relever le duel', alreadyPlayed:'Tu as déjà relevé ce duel sur cet appareil. Tu peux rejouer pour le plaisir, le résultat compté ne changera pas.',
      alreadyDone:'Ce duel est déjà terminé : {opponent} a marqué {score} pts contre {creator} ({creatorScore} pts).',
      serverOk:'Duel confirmé par le serveur Technorizon ✓', serverPending:'Lien autonome : le score du créateur est celui du lien, l’enregistrement serveur se fera automatiquement dès son activation.',
      yourTurn:'À toi de jouer, mêmes questions que {name} !',
      creatorDone:'Ton duel est prêt !', creatorJaya:'{score} pts, beau défi ! Envoie ton lien : ton ami jouera exactement les mêmes questions ⚔️',
      linkLabel:'Ton lien de duel (valable 30 jours)', copy:'📋 Copier le lien', copied:'Lien de duel copié ✓', shareNative:'↗ Partager', facebook:'Facebook', messenger:'Messenger', whatsapp:'WhatsApp',
      qrNote:'Ou fais scanner ce QR code (généré sur ton appareil, aucun service externe) :',
      shareText:'⚔️ Je te défie sur la Game Zone Technorizon ! J’ai marqué {score} pts sur 5 questions. À toi de jouer les mêmes questions et de faire mieux :',
      win:'🏆 Tu gagnes le duel !', lose:'{name} garde l’avantage…', draw:'Égalité parfaite !',
      versus:'{me} : {myScore} pts · {name} : {score} pts',
      jayaWin:'Victoire ! {myScore} pts contre {score}, la piste est à toi 🏆', jayaLose:'{name} gagne {score} à {myScore}. La revanche est pour toi, je le sens ⚔️', jayaDraw:'{myScore} partout ! Impossible de vous départager, il faut une revanche 😎',
      revenge:'🔁 Revanche : je joue et j’envoie mon lien', newDuel:'⚔️ Nouveau duel',
      sameName:'Tu ne peux pas relever ton propre duel avec le même pseudo. Choisis un autre pseudo pour jouer ce duel.',
      resultShareText:'⚔️ Duel Technorizon : {myScore} pts contre {score} pts pour {name}. Qui veut relever le prochain défi ?',
      partyTitle:'Mode soirée', partyLead:'2 à 6 joueurs sur le même téléphone, chacun son tour. Scores séparés, équipes possibles, manche finale entre les deux meilleurs, podium animé par Jaya.',
      partyCard:'2 à 6 joueurs, même téléphone, équipes et manche finale.', duelCard:'Joue 5 questions, envoie ton lien, ton ami joue les mêmes.',
      players:'Joueurs', addPlayer:'+ Joueur', removePlayer:'− Joueur', playerN:'Joueur {n}', teams:'Jouer en 2 équipes', teamA:'Équipe A', teamB:'Équipe B',
      startParty:'🎉 Lancer la soirée', partyNote:'3 questions par joueur, puis manche finale : les 2 meilleurs, 3 questions chacun, points doublés.',
      turnOf:'Au tour de {name}', finalTitle:'Manche finale', finalJaya:'Place à la finale ! {a} contre {b}, 3 questions chacun, points doublés. Que le meilleur gagne 🔥',
      finalBtn:'🔥 Lancer la manche finale', podium:'Podium de la soirée', winnerJaya:'🏆 {name} remporte la soirée avec {score} pts ! Jaya valide, la piste de danse est à toi 🎉',
      teamWin:'{team} remporte la soirée : {score} pts', replayParty:'🔁 Rejouer avec les mêmes joueurs', newParty:'🎉 Nouvelle soirée',
      pts:'pts', correctOf:'{correct} bonnes réponses', sharePartyText:'🎉 Soirée Technorizon : {name} gagne avec {score} pts ! Qui veut la revanche ?',
      questionDuel:'Question du duel', questionParty:'Question de soirée' },
    en: { duelTitle:'Friend duel', duelLead:'5 questions, the same for you and your friend: 3 Blind Test, 1 TechnoQuiz, 1 Hit or Myth. You play, send your link, your friend plays the same questions whenever they like. No real time, everyone at their own pace.',
      create:'⚔️ Create a duel and play', createNote:'Your score travels in the link: your friend must beat it on the same questions.',
      pasteLabel:'Did you receive a duel link?', pastePlaceholder:'Paste the duel link here', pasteBtn:'Open this duel', pasteBad:'This duel link cannot be read. Check you copied it in full.',
      stats:'Your duels: {created} created · {played} accepted · {wins} win(s)',
      challengeFrom:'{name} challenges you on Technorizon!', challengeScore:'Score to beat: {score} pts ({correct} / 5 correct), on the same 5 questions.',
      challengeJaya:'{name} scored {score} pts. Same challenge, same questions: beat it, I am counting ⚔️',
      playDuel:'⚔️ Accept the duel', alreadyPlayed:'You already played this duel on this device. You can replay for fun, the counted result will not change.',
      alreadyDone:'This duel is already finished: {opponent} scored {score} pts against {creator} ({creatorScore} pts).',
      serverOk:'Duel confirmed by the Technorizon server ✓', serverPending:'Self-contained link: the creator score is the one in the link, server registration will happen automatically once activated.',
      yourTurn:'Your turn, same questions as {name}!',
      creatorDone:'Your duel is ready!', creatorJaya:'{score} pts, nice challenge! Send your link: your friend will play exactly the same questions ⚔️',
      linkLabel:'Your duel link (valid 30 days)', copy:'📋 Copy the link', copied:'Duel link copied ✓', shareNative:'↗ Share', facebook:'Facebook', messenger:'Messenger', whatsapp:'WhatsApp',
      qrNote:'Or let them scan this QR code (generated on your device, no external service):',
      shareText:'⚔️ I challenge you in the Technorizon Game Zone! I scored {score} pts on 5 questions. Play the same questions and beat me:',
      win:'🏆 You win the duel!', lose:'{name} keeps the lead…', draw:'Perfect draw!',
      versus:'{me}: {myScore} pts · {name}: {score} pts',
      jayaWin:'Victory! {myScore} pts to {score}, the dancefloor is yours 🏆', jayaLose:'{name} wins {score} to {myScore}. The rematch is yours, I can feel it ⚔️', jayaDraw:'{myScore} each! Impossible to split you, rematch needed 😎',
      revenge:'🔁 Rematch: I play and send my link', newDuel:'⚔️ New duel',
      sameName:'You cannot accept your own duel with the same nickname. Pick another nickname to play this duel.',
      resultShareText:'⚔️ Technorizon duel: {myScore} pts against {score} pts for {name}. Who wants the next challenge?',
      partyTitle:'Party mode', partyLead:'2 to 6 players on the same phone, taking turns. Separate scores, optional teams, a final round between the top two, podium hosted by Jaya.',
      partyCard:'2 to 6 players, same phone, teams and a final round.', duelCard:'Play 5 questions, send your link, your friend plays the same ones.',
      players:'Players', addPlayer:'+ Player', removePlayer:'− Player', playerN:'Player {n}', teams:'Play in 2 teams', teamA:'Team A', teamB:'Team B',
      startParty:'🎉 Start the party', partyNote:'3 questions per player, then the final: top 2, 3 questions each, double points.',
      turnOf:'{name} to play', finalTitle:'Final round', finalJaya:'Time for the final! {a} against {b}, 3 questions each, double points. May the best win 🔥',
      finalBtn:'🔥 Start the final round', podium:'Party podium', winnerJaya:'🏆 {name} wins the party with {score} pts! Jaya approves, the dancefloor is yours 🎉',
      teamWin:'{team} wins the party: {score} pts', replayParty:'🔁 Play again, same players', newParty:'🎉 New party',
      pts:'pts', correctOf:'{correct} correct answers', sharePartyText:'🎉 Technorizon party: {name} wins with {score} pts! Who wants a rematch?',
      questionDuel:'Duel question', questionParty:'Party question' }
  };
  const dp = (key, vars = {}) => ((DUEL_COPY[lang] || DUEL_COPY.en)[key] || key).replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '');
  const duelStage = $('#duel-stage');
  const duelAudio = $('#duel-audio');
  const partyStage = $('#party-stage');
  const partyAudio = $('#party-audio');
  function stopDuelAudio() { [duelAudio, partyAudio].forEach(a => { if (a) { a.pause(); a.currentTime = 0; } }); }
  document.querySelectorAll('.game-tab').forEach(tab => tab.addEventListener('click', () => { if (!['duel', 'party'].includes(tab.dataset.game)) stopDuelAudio(); }));

  const randomToken = (length = 12) => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(length);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return [...bytes].map(b => alphabet[b % alphabet.length]).join('');
  };
  const fnvCheck = text => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const b64urlEncode = text => btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64urlDecode = text => decodeURIComponent(escape(atob(text.replace(/-/g, '+').replace(/_/g, '/'))));
  function duelLink(payload) {
    const body = b64urlEncode(JSON.stringify(payload));
    return 'https://www.technorizon.fr/jeux-musicaux.html#duel=' + body + '.' + fnvCheck(body);
  }
  function parseDuelPayload(raw) {
    try {
      const text = String(raw || '').trim();
      const match = text.match(/duel=([A-Za-z0-9_-]+\.[a-z0-9]+)/) || text.match(/^([A-Za-z0-9_-]+\.[a-z0-9]+)$/);
      if (!match) return null;
      const [body, check] = match[1].split('.');
      if (fnvCheck(body) !== check) return null;
      const data = JSON.parse(b64urlDecode(body));
      if (!data || data.v !== 1) return null;
      const token = String(data.t || ''); const seed = String(data.s || '');
      const from = cleanName(String(data.f || ''));
      const score = Number(data.sc); const correct = Number(data.co);
      if (!/^[A-Za-z0-9_-]{8,32}$/.test(token) || !/^[A-Za-z0-9_-]{8,32}$/.test(seed)) return null;
      if (from.length < 2 || !Number.isInteger(score) || score < 0 || score > 650 || !Number.isInteger(correct) || correct < 0 || correct > 5) return null;
      return { token, seed, from, score, correct, parent: /^[A-Za-z0-9_-]{8,32}$/.test(String(data.p || '')) ? String(data.p) : '' };
    } catch { return null; }
  }
  const DUEL_PLAYED_KEY = 'technorizon-duels-played-v1';
  const playedDuels = () => { try { const v = JSON.parse(localStorage.getItem(DUEL_PLAYED_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  function markDuelPlayed(token) { try { localStorage.setItem(DUEL_PLAYED_KEY, JSON.stringify([...new Set([...playedDuels(), token])].slice(-100))); } catch {} }

  // Questions déterministes : même générateur que le défi du jour (chantier 4),
  // graine du duel au lieu de la date. Mêmes questions, mêmes réponses, même ordre.
  const duelQuestions = seed => seededQuestions('duel-' + seed);
  function makeSeededQuestion(rng, track, kind, pool) {
    if (kind === 'quiz') {
      const correct = primaryArtist(track.artist); const seen = new Set([normKey(correct)]); const alts = [];
      for (const item of seededShuffle(pool, rng)) { if (alts.length >= 3) break; const label = primaryArtist(item.artist); if (seen.has(normKey(label))) continue; seen.add(normKey(label)); alts.push(label); }
      return { type: 'quiz', track, text: `Qui interprète « ${track.title} » ?`, correct, answers: seededShuffle([correct, ...alts], rng) };
    }
    if (kind === 'intox') {
      const other = seededShuffle(pool, rng).find(item => normKey(primaryArtist(item.artist)) !== normKey(primaryArtist(track.artist)));
      const isTrue = rng() < 0.5;
      return { type: 'intox', track, text: `« ${track.title} » est interprété par ${isTrue ? track.artist : (other ? primaryArtist(other.artist) : 'Technorizon')}.`, correct: isTrue ? 'true' : 'false',
        detail: isTrue ? `Exact : « ${track.title} » est bien interprété par ${track.artist}.` : `Intox : « ${track.title} » est interprété par ${track.artist}.` };
    }
    const qtype = kind === 'blind-artist' ? 'artist' : kind === 'blind-both' ? 'both' : 'title';
    const correct = blindAnswerLabel(track, qtype);
    const seen = new Set([normKey(correct), normKey(track.title), normKey(primaryArtist(track.artist))]); const alts = [];
    for (const item of seededShuffle(pool, rng)) {
      if (alts.length >= 3) break;
      if (item.id === track.id) continue;
      const label = blindAnswerLabel(item, qtype);
      if (seen.has(normKey(label))) continue;
      if (qtype !== 'title' && normKey(primaryArtist(item.artist)) === normKey(primaryArtist(track.artist))) continue;
      seen.add(normKey(label)); alts.push(label);
    }
    return { type: 'blind', track, qtype, correct, answers: seededShuffle([correct, ...alts], rng) };
  }
  function partyQuestions(seed, count, offset = 0) {
    const rng = mulberry32(xmur3('technorizon-party-' + seed + '-' + offset + '-v1')());
    const kinds = ['blind-title', 'quiz', 'blind-artist', 'intox', 'blind-both'];
    const usedTitles = new Set(); const tracks = [];
    for (const track of seededShuffle(blindBank, rng)) {
      if (tracks.length >= count) break;
      const key = normKey(track.title);
      if (usedTitles.has(key)) continue;
      usedTitles.add(key); tracks.push(track);
    }
    return tracks.map((track, i) => makeSeededQuestion(rng, track, kinds[(i + offset) % kinds.length], blindBank));
  }

  // Moteur commun duel/soirée : barème du défi du jour (comparable),
  // Blind Test 100 + rapidité jusqu'à 50 (extrait 15 s, fenêtre 22 s),
  // quiz/intox 100. Multiplicateur par question pour la manche finale.
  function runMixedGame({ stage, audio, questions, owners, multipliers, headerFor, scoreNode, roundNode, fallbackSeed, onFinish, initialScores, initialCorrects }) {
    const playerCount = Math.max(...owners) + 1;
    const state = { index: 0, locked: false, firstPlayAt: 0,
      scores: initialScores ? [...initialScores] : Array(playerCount).fill(0),
      corrects: initialCorrects ? [...initialCorrects] : Array(playerCount).fill(0),
      combos: Array(playerCount).fill(0), history: [] };
    const totalScore = () => state.scores.reduce((a, b) => a + b, 0);
    function syncHead() {
      if (roundNode) roundNode.textContent = `${Math.min(state.index + 1, questions.length)} / ${questions.length}`;
      if (scoreNode) scoreNode.textContent = totalScore() + ' pts';
    }
    function next() {
      state.index += 1;
      if (state.index >= questions.length) { stopQuestionTimer(); if (audio) audio.pause(); onFinish(state); }
      else show();
    }
    function feedback(correct, label, detail, points) {
      const owner = owners[state.index];
      state.combos[owner] = correct ? state.combos[owner] + 1 : 0;
      if (correct) { state.scores[owner] += points; state.corrects[owner] += 1; }
      state.history.push({ correct, label, owner, points: correct ? points : 0 });
      syncHead();
      const node = stage.querySelector('.feedback');
      if (node) { node.className = 'feedback ' + (correct ? 'good' : 'bad'); node.textContent = detail + (correct ? ` · +${points} pts` : ''); }
      setJayaReaction(stage, correct, state.combos[owner]);
      addNextButton(stage.querySelector('.question-wrap'), next);
    }
    async function show() {
      state.locked = false; state.firstPlayAt = 0;
      const question = questions[state.index];
      const mult = (multipliers && multipliers[state.index]) || 1;
      syncHead();
      const head = headerFor ? headerFor(state.index, state) : '';
      const progress = progressHtml(state.index + 1, questions.length, state.scores[owners[state.index]], state.combos[owners[state.index]]);
      if (question.type !== 'blind') {
        const answers = question.type === 'intox'
          ? [{ value: 'true', label: t('hitTrue') }, { value: 'false', label: t('intoxFalse') }]
          : question.answers.map(answer => ({ value: answer, label: answer }));
        stage.innerHTML = `<div class="question-wrap">${head}${progress}<span class="question-label">${state.index + 1} / ${questions.length}${mult > 1 ? ' · ×' + mult : ''}</span>${jayaHost(question.text)}<div class="answers">${answers.map(a => `<button class="answer-btn" type="button" data-value="${escapeHtml(a.value)}">${escapeHtml(a.label)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
        stage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => {
          if (state.locked) return;
          state.locked = true; stopQuestionTimer();
          const correct = button.dataset.value === question.correct;
          stage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.value === question.correct) item.classList.add('correct'); });
          if (!correct) button.classList.add('wrong');
          const detail = question.type === 'intox' ? question.detail : (correct ? t('goodAnswer') : t('rightAnswer', { answer: question.correct }));
          feedback(correct, question.type === 'intox' ? question.detail : `${question.track.artist} — ${question.track.title}`, detail, 100 * mult);
        }));
        startQuestionTimer(stage, () => {
          if (state.locked) return;
          state.locked = true;
          stage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.value === question.correct) item.classList.add('correct'); });
          feedback(false, question.type === 'intox' ? question.detail : `${question.track.artist} — ${question.track.title}`, bt('timeUp'), 0);
        }, 10);
        return;
      }
      loading(stage, t('preparing'));
      try {
        const preview = await fetchPreview(question.track);
        audio.src = preview.url; audio.load();
        const nextQ = questions[state.index + 1];
        if (nextQ && nextQ.type === 'blind') fetchPreview(nextQ.track).catch(() => {});
        const ask = question.qtype === 'artist' ? bt('askArtist') : question.qtype === 'both' ? bt('askBoth') : bt('askTitle');
        stage.innerHTML = `<div class="question-wrap">${head}${progress}<span class="question-label">${state.index + 1} / ${questions.length} · ${escapeHtml(bt('diffFacile'))}${mult > 1 ? ' · ×' + mult : ''}</span>${jayaHost(ask)}<button class="audio-action" type="button">${escapeHtml(t('listen'))}</button><div class="answers">${question.answers.map(a => `<button class="answer-btn locked-wait" type="button" disabled data-answer="${escapeHtml(a)}">${escapeHtml(a)}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p></div>`;
        const play = stage.querySelector('.audio-action');
        let timerStarted = false;
        const startTimer = () => {
          if (timerStarted) return; timerStarted = true;
          startQuestionTimer(stage, () => {
            if (state.locked) return;
            state.locked = true; audio.pause();
            stage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.answer === question.correct) item.classList.add('correct'); });
            feedback(false, `${question.track.artist} — ${question.track.title}`, bt('timeUp') + ' ' + t('wasTrack', { artist: question.track.artist, title: question.track.title }), 0);
          }, 22);
        };
        play.addEventListener('click', async () => {
          try {
            if (!audio.paused) { audio.pause(); play.textContent = t('listenAgain'); play.classList.remove('playing'); return; }
            if (audio.ended || audio.currentTime >= 15) audio.currentTime = 0;
            await audio.play();
            if (!state.firstPlayAt) state.firstPlayAt = Date.now();
            stage.querySelectorAll('.answer-btn').forEach(b => { b.disabled = false; b.classList.remove('locked-wait'); });
            startTimer();
            play.textContent = t('pause'); play.classList.add('playing');
          } catch { const f = stage.querySelector('.feedback'); if (f) f.textContent = t('audioError'); }
        });
        audio.ontimeupdate = () => { if (audio.currentTime >= 15) { audio.pause(); play.textContent = t('listenAgain'); play.classList.remove('playing'); } };
        stage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () => {
          if (state.locked) return;
          state.locked = true; stopQuestionTimer(); audio.pause();
          const correct = button.dataset.answer === question.correct;
          const elapsed = state.firstPlayAt ? (Date.now() - state.firstPlayAt) / 1000 : 22;
          const speed = Math.round(50 * Math.max(0, Math.min(1, 1 - elapsed / 22)));
          stage.querySelectorAll('.answer-btn').forEach(item => { item.disabled = true; if (item.dataset.answer === question.correct) item.classList.add('correct'); });
          if (!correct) button.classList.add('wrong');
          feedback(correct, `${question.track.artist} — ${question.track.title}`,
            correct ? t('correctTrack', { artist: question.track.artist, title: question.track.title }) : t('wasTrack', { artist: question.track.artist, title: question.track.title }),
            (100 + speed) * mult);
        }));
      } catch {
        // Extrait indisponible : même titre en question quiz, partie toujours jouable.
        const rng = mulberry32(xmur3((fallbackSeed || 'mixed') + '-fallback-' + state.index)());
        questions[state.index] = makeSeededQuestion(rng, question.track, 'quiz', blindBank);
        show();
      }
    }
    show();
    return state;
  }

  // QR code généré localement (mode octet, correction M, versions 1 à 10),
  // aucun service externe, aucune donnée envoyée.
  function qrMatrix(text) {
    const EC_M = [null,
      { ec: 10, groups: [[1, 16]] }, { ec: 16, groups: [[1, 28]] }, { ec: 26, groups: [[1, 44]] },
      { ec: 18, groups: [[2, 32]] }, { ec: 24, groups: [[2, 43]] }, { ec: 16, groups: [[4, 27]] },
      { ec: 18, groups: [[4, 31]] }, { ec: 22, groups: [[2, 38], [2, 39]] }, { ec: 22, groups: [[3, 36], [2, 37]] },
      { ec: 26, groups: [[4, 43], [1, 44]] }];
    const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    const REMAINDER = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
    const VERSION_INFO = { 7: 0x07C94, 8: 0x085BC, 9: 0x09A99, 10: 0x0A4D3 };
    const bytes = [...unescape(encodeURIComponent(text))].map(c => c.charCodeAt(0));
    let version = 0; let dataCapacity = 0;
    for (let v = 1; v <= 10; v++) {
      dataCapacity = EC_M[v].groups.reduce((sum, [n, cw]) => sum + n * cw, 0);
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      if (headerBits + bytes.length * 8 <= dataCapacity * 8) { version = v; break; }
    }
    if (!version) return null;
    const bits = [];
    const pushBits = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
    pushBits(0b0100, 4); pushBits(bytes.length, version <= 9 ? 8 : 16);
    bytes.forEach(b => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCapacity * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let pad = 0xEC; data.length < dataCapacity; pad ^= 0xEC ^ 0x11) data.push(pad);
    // Reed-Solomon sur GF(256), polynôme primitif 0x11D
    const EXP = new Array(512); const LOG = new Array(256);
    for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const gfMul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
    function rsRemainder(block, degree) {
      // Générateur g(x) = produit (x - alpha^i), coefficients décroissants,
      // puis division polynomiale directe du bloc complété par des zéros.
      let gen = [1];
      for (let i = 0; i < degree; i++) {
        const next = new Array(gen.length + 1).fill(0);
        gen.forEach((coef, j) => { next[j] ^= coef; next[j + 1] ^= gfMul(coef, EXP[i]); });
        gen = next;
      }
      const msg = [...block, ...new Array(degree).fill(0)];
      for (let i = 0; i < block.length; i++) {
        const coef = msg[i];
        if (coef) gen.forEach((g, j) => { msg[i + j] ^= gfMul(g, coef); });
      }
      return msg.slice(block.length);
    }
    const blocks = []; let offset = 0;
    EC_M[version].groups.forEach(([count, cw]) => {
      for (let i = 0; i < count; i++) { const block = data.slice(offset, offset + cw); offset += cw; blocks.push({ data: block, ec: rsRemainder(block, EC_M[version].ec) }); }
    });
    const codewords = [];
    const maxData = Math.max(...blocks.map(b => b.data.length));
    for (let i = 0; i < maxData; i++) blocks.forEach(b => { if (i < b.data.length) codewords.push(b.data[i]); });
    for (let i = 0; i < EC_M[version].ec; i++) blocks.forEach(b => codewords.push(b.ec[i]));
    const finalBits = [];
    codewords.forEach(cw => { for (let i = 7; i >= 0; i--) finalBits.push((cw >>> i) & 1); });
    for (let i = 0; i < REMAINDER[version]; i++) finalBits.push(0);
    const size = version * 4 + 17;
    function baseMatrix() {
      const m = Array.from({ length: size }, () => new Array(size).fill(null));
      const set = (x, y, v) => { if (x >= 0 && x < size && y >= 0 && y < size) m[y][x] = v; };
      const finder = (cx, cy) => {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          set(cx + dx, cy + dy, dist !== 2 && dist !== 4 ? 1 : 0);
        }
      };
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      for (let i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0 ? 1 : 0); set(6, i, i % 2 === 0 ? 1 : 0); }
      const centers = ALIGN[version];
      centers.forEach(cy => centers.forEach(cx => {
        if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1 ? 1 : 0);
      }));
      // Zones réservées : format (et version si >= 7), module sombre
      for (let i = 0; i < 9; i++) { if (m[8][i] === null) m[8][i] = 0; if (m[i][8] === null) m[i][8] = 0; }
      for (let i = 0; i < 8; i++) { m[8][size - 1 - i] = 0; m[size - 1 - i][8] = 0; }
      m[size - 8][8] = 1;
      if (version >= 7) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { m[i][size - 11 + j] = 0; m[size - 11 + j][i] = 0; }
      return m;
    }
    const MASKS = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
      (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
      (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
    ];
    function build(mask) {
      const m = baseMatrix();
      let bitIndex = 0; let upward = true;
      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) {
          const y = upward ? size - 1 - vert : vert;
          for (let j = 0; j < 2; j++) {
            const x = right - j;
            if (m[y][x] !== null) continue;
            let bit = bitIndex < finalBits.length ? finalBits[bitIndex++] : 0;
            if (MASKS[mask](x, y)) bit ^= 1;
            m[y][x] = bit;
          }
        }
        upward = !upward;
      }
      // Information de format, niveau M = 00
      let formatData = mask; let rem = formatData;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >>> 9) & 1) ? 0x537 : 0);
      const format = ((formatData << 10) | (rem & 0x3FF)) ^ 0x5412;
      const bit = i => (format >>> i) & 1;
      for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
      m[7][8] = bit(6); m[8][8] = bit(7); m[8][7] = bit(8);
      for (let i = 9; i < 15; i++) m[8][14 - i] = bit(i);
      for (let i = 0; i < 8; i++) m[8][size - 1 - i] = bit(i);
      for (let i = 8; i < 15; i++) m[size - 15 + i][8] = bit(i);
      m[size - 8][8] = 1;
      if (version >= 7) {
        const info = VERSION_INFO[version];
        for (let i = 0; i < 18; i++) { const b = (info >>> i) & 1; m[Math.floor(i / 3)][i % 3 + size - 11] = b; m[i % 3 + size - 11][Math.floor(i / 3)] = b; }
      }
      return m;
    }
    function penalty(m) {
      let score = 0;
      const lines = [...m, ...m[0].map((_, x) => m.map(row => row[x]))];
      lines.forEach(line => {
        let runColor = line[0]; let run = 1;
        for (let i = 1; i <= line.length; i++) {
          if (i < line.length && line[i] === runColor) run++;
          else { if (run >= 5) score += 3 + (run - 5); runColor = line[i]; run = 1; }
        }
        const text = line.join('');
        ['10111010000', '00001011101'].forEach(pattern => {
          let at = text.indexOf(pattern);
          while (at !== -1) { score += 40; at = text.indexOf(pattern, at + 1); }
        });
      });
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++)
        if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) score += 3;
      const dark = m.flat().reduce((a, b) => a + b, 0);
      const percent = dark * 100 / (size * size);
      score += Math.floor(Math.abs(percent - 50) / 5) * 10;
      return score;
    }
    let best = null; let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const candidate = build(mask); const score = penalty(candidate);
      if (score < bestScore) { bestScore = score; best = candidate; }
    }
    return best;
  }
  function drawQr(canvas, text) {
    const matrix = qrMatrix(text);
    if (!matrix || !canvas) return false;
    const quiet = 4; const scale = 8; const size = matrix.length;
    canvas.width = (size + quiet * 2) * scale; canvas.height = canvas.width;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return false;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0a0c11';
    matrix.forEach((row, y) => row.forEach((cell, x) => { if (cell) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale); }));
    return true;
  }

  function shareButtonsHtml() {
    return `<div class="duel-share">
      <button class="secondary-action" type="button" data-share="native">${escapeHtml(dp('shareNative'))}</button>
      <button class="secondary-action" type="button" data-share="facebook">${escapeHtml(dp('facebook'))}</button>
      <button class="secondary-action" type="button" data-share="messenger">${escapeHtml(dp('messenger'))}</button>
      <button class="secondary-action" type="button" data-share="whatsapp">${escapeHtml(dp('whatsapp'))}</button>
      <button class="secondary-action" type="button" data-share="copy">${escapeHtml(dp('copy'))}</button>
    </div><p class="share-game-status" aria-live="polite"></p>`;
  }
  function bindShareButtons(stage, text, url) {
    const status = stage.querySelector('.share-game-status');
    stage.querySelectorAll('[data-share]').forEach(button => button.addEventListener('click', async () => {
      const kind = button.dataset.share;
      const full = text + ' ' + url;
      try {
        if (kind === 'native' && navigator.share) { await navigator.share({ title: 'Technorizon – Game Zone', text, url }); return; }
        if (kind === 'facebook') { window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '&quote=' + encodeURIComponent(text), '_blank', 'noopener'); return; }
        if (kind === 'whatsapp') { window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank', 'noopener'); return; }
        if (kind === 'messenger') {
          // Pas d'identifiant d'application Facebook : lien profond Messenger,
          // repli copie si l'application n'est pas là.
          window.location.href = 'fb-messenger://share/?link=' + encodeURIComponent(url);
          setTimeout(async () => { try { await navigator.clipboard.writeText(full); if (status) status.textContent = dp('copied'); } catch {} }, 600);
          return;
        }
        await navigator.clipboard.writeText(kind === 'copy' ? url : full);
        if (status) status.textContent = dp('copied');
      } catch (e) { if (e && e.name !== 'AbortError' && status) status.textContent = full; }
    }));
  }
  async function duelServer(payload) {
    try {
      const response = await fetch('/api/game-leaderboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'duel', playerCode: ensurePlayerCode(), eventId: newScoreEventId(), ...payload }) });
      if (!response.ok) throw new Error('duel');
      return await response.json().catch(() => ({ ok: true }));
    } catch { queuePendingScore({ mode: 'duel', playerCode: ensurePlayerCode(), eventId: newScoreEventId(), ...payload }); return null; }
  }
  async function fetchServerDuel(token) {
    try {
      const response = await fetch('/api/game-leaderboard?mode=duel&token=' + encodeURIComponent(token), { cache: 'no-store' });
      if (!response.ok) return null;
      const data = await response.json().catch(() => null);
      return data && data.duel ? data.duel : null;
    } catch { return null; }
  }
  function openGamePanel(game) {
    document.querySelector(`.game-tab[data-game="${game}"]`)?.click();
    $(`#game-${game}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function duelStatsLine() {
    const d = player.duel || { created: 0, played: 0, wins: 0 };
    return dp('stats', { created: d.created || 0, played: d.played || 0, wins: d.wins || 0 });
  }
  function renderDuelIntro() {
    if (!duelStage) return;
    $('#duel-round').textContent = '0 / 5'; $('#duel-score').textContent = '0 pts';
    duelStage.innerHTML = `${jayaHost(dp('duelLead'))}
      <p class="result-text">${escapeHtml(dp('createNote'))}</p>
      <button class="primary-action" id="duel-create" type="button">${escapeHtml(dp('create'))}</button>
      <form id="duel-paste-form" class="duel-paste">
        <label for="duel-paste">${escapeHtml(dp('pasteLabel'))}</label>
        <input id="duel-paste" type="text" autocomplete="off" placeholder="${escapeHtml(dp('pastePlaceholder'))}">
        <button class="secondary-action" type="submit">${escapeHtml(dp('pasteBtn'))}</button>
        <p class="share-game-status" aria-live="polite"></p>
      </form>
      <p class="ranking-note">${escapeHtml(duelStatsLine())}</p>`;
    $('#duel-create').addEventListener('click', () => startDuelCreate(''));
    $('#duel-paste-form').addEventListener('submit', event => {
      event.preventDefault();
      const incoming = parseDuelPayload($('#duel-paste').value);
      if (!incoming) { duelStage.querySelector('.share-game-status').textContent = dp('pasteBad'); return; }
      renderDuelChallenge(incoming);
    });
  }
  function nameFormHtml() {
    return player.name ? '' : `<form class="result-name-form"><input maxlength="18" autocomplete="nickname" placeholder="${escapeHtml(t('nickname'))}" aria-label="${escapeHtml(t('yourNickname'))}"><button class="primary-action" type="submit">${escapeHtml(t('saveScore'))}</button></form>`;
  }
  function startDuelCreate(parentToken) {
    stopDuelAudio(); stopBlindAudio(); stopDailyAudio();
    const seed = randomToken(12); const token = randomToken(12);
    runMixedGame({
      stage: duelStage, audio: duelAudio, questions: duelQuestions(seed), owners: [0, 0, 0, 0, 0],
      scoreNode: $('#duel-score'), roundNode: $('#duel-round'), fallbackSeed: 'duel-' + seed,
      headerFor: () => `<p class="duel-turn">⚔️ ${escapeHtml(dp('duelTitle'))}</p>`,
      onFinish: state => finishDuelCreate({ token, seed, parent: parentToken, score: state.scores[0], correct: state.corrects[0], history: state.history })
    });
  }
  function finishDuelCreate(result) {
    let completed = false; let outcome = null;
    const recap = result.history.map(item => `<li class="${item.correct ? 'ok' : ''}">${item.correct ? '✅' : '❌'} ${escapeHtml(item.label)}</li>`).join('');
    duelStage.innerHTML = `${jayaHost(dp('creatorJaya', { score: result.score }), 'finish')}
      <div class="result-score">${result.score}</div>
      <h3 class="result-title">${escapeHtml(dp('creatorDone'))}</h3>
      <p class="result-text">${player.name ? escapeHtml(t('added', { name: player.name })) : escapeHtml(t('yourNickname'))}</p>
      ${nameFormHtml()}
      <div class="result-unlocks"></div>
      <div class="duel-link-zone"></div>
      ${recap ? `<h4>${escapeHtml(t('recap'))}</h4><ol class="result-recap">${recap}</ol>` : ''}`;
    const showLink = () => {
      const payload = { v: 1, t: result.token, s: result.seed, f: player.name, sc: result.score, co: result.correct, p: result.parent || '' };
      const url = duelLink(payload);
      const zone = duelStage.querySelector('.duel-link-zone');
      zone.innerHTML = `<label class="duel-link-label" for="duel-link">${escapeHtml(dp('linkLabel'))}</label>
        <input id="duel-link" class="duel-link" type="text" readonly value="${escapeHtml(url)}">
        ${shareButtonsHtml()}
        <p class="ranking-note">${escapeHtml(dp('qrNote'))}</p>
        <canvas id="duel-qr" class="duel-qr" width="296" height="296" aria-label="QR code du lien de duel"></canvas>
        <p class="ranking-note duel-server-note" aria-live="polite"></p>
        <div class="result-actions"><button class="secondary-action" data-action="new-duel" type="button">${escapeHtml(dp('newDuel'))}</button>
        <a class="secondary-action" href="/" target="_blank" rel="noopener">${escapeHtml(t('listenRadio'))}</a></div>`;
      bindShareButtons(zone, dp('shareText', { score: result.score }), url);
      drawQr(zone.querySelector('#duel-qr'), url);
      zone.querySelector('[data-action="new-duel"]').addEventListener('click', () => startDuelCreate(''));
      duelServer({ action: 'create', token: result.token, seed: result.seed, name: player.name, score: result.score, correct: result.correct, parent: result.parent || '' })
        .then(data => { const note = zone.querySelector('.duel-server-note'); if (note) note.textContent = data ? dp('serverOk') : dp('serverPending'); });
    };
    const finish = () => {
      if (completed || !player.name) return;
      completed = true;
      player.duel = player.duel || { created: 0, played: 0, wins: 0 };
      player.duel.created = (player.duel.created || 0) + 1;
      outcome = completeGame(dp('duelTitle'), result.score, { correct: result.correct, total: 5, historyKey: 'duel' });
      const unlocks = duelStage.querySelector('.result-unlocks');
      if (unlocks) unlocks.innerHTML = unlocksHtml(outcome);
      showLink();
    };
    const form = duelStage.querySelector('.result-name-form');
    if (form) form.addEventListener('submit', event => {
      event.preventDefault();
      const name = cleanName(form.querySelector('input').value);
      if (!name) return;
      player.name = name; saveState(); form.remove();
      duelStage.querySelector('.result-text').textContent = t('added', { name: player.name });
      finish();
    });
    finish();
  }
  async function renderDuelChallenge(incoming) {
    if (!duelStage) return;
    openGamePanel('duel');
    $('#duel-round').textContent = '0 / 5'; $('#duel-score').textContent = '0 pts';
    duelStage.innerHTML = `${jayaHost(dp('challengeJaya', { name: incoming.from, score: incoming.score }))}
      <h3 class="result-title">${escapeHtml(dp('challengeFrom', { name: incoming.from }))}</h3>
      <p class="result-text">${escapeHtml(dp('challengeScore', { score: incoming.score, correct: incoming.correct }))}</p>
      <p class="ranking-note duel-server-note" aria-live="polite"></p>
      <div class="duel-challenge-actions"></div>`;
    const server = await fetchServerDuel(incoming.token);
    const note = duelStage.querySelector('.duel-server-note');
    const actions = duelStage.querySelector('.duel-challenge-actions');
    if (!actions) return;
    if (server) {
      incoming.from = cleanName(server.creator_name || incoming.from);
      incoming.score = Number(server.creator_score) || 0;
      incoming.correct = Number(server.creator_correct) || 0;
      incoming.seed = String(server.seed || incoming.seed);
      if (note) note.textContent = dp('serverOk');
      duelStage.querySelector('.result-title').textContent = dp('challengeFrom', { name: incoming.from });
      duelStage.querySelector('.result-text').textContent = dp('challengeScore', { score: incoming.score, correct: incoming.correct });
      if (server.opponent_name) {
        actions.innerHTML = `<p class="result-text">${escapeHtml(dp('alreadyDone', { opponent: server.opponent_name, score: server.opponent_score, creator: incoming.from, creatorScore: incoming.score }))}</p>
          <div class="result-actions"><button class="primary-action" data-action="revenge" type="button">${escapeHtml(dp('revenge'))}</button>
          <button class="secondary-action" data-action="play-fun" type="button">${escapeHtml(dp('playDuel'))}</button></div>`;
        actions.querySelector('[data-action="revenge"]').addEventListener('click', () => startDuelCreate(incoming.token));
        actions.querySelector('[data-action="play-fun"]').addEventListener('click', () => startDuelAccept(incoming, false));
        return;
      }
    } else if (note) note.textContent = dp('serverPending');
    const already = playedDuels().includes(incoming.token);
    actions.innerHTML = `${already ? `<p class="result-text">${escapeHtml(dp('alreadyPlayed'))}</p>` : ''}
      <button class="primary-action" data-action="accept" type="button">${escapeHtml(dp('playDuel'))}</button>`;
    actions.querySelector('[data-action="accept"]').addEventListener('click', () => startDuelAccept(incoming, !already));
  }
  function startDuelAccept(incoming, counted) {
    stopDuelAudio(); stopBlindAudio(); stopDailyAudio();
    runMixedGame({
      stage: duelStage, audio: duelAudio, questions: duelQuestions(incoming.seed), owners: [0, 0, 0, 0, 0],
      scoreNode: $('#duel-score'), roundNode: $('#duel-round'), fallbackSeed: 'duel-' + incoming.seed,
      headerFor: () => `<p class="duel-turn">⚔️ ${escapeHtml(dp('yourTurn', { name: incoming.from }))}</p>`,
      onFinish: state => finishDuelAccept(incoming, counted, state)
    });
  }
  function finishDuelAccept(incoming, counted, state) {
    const myScore = state.scores[0]; const myCorrect = state.corrects[0];
    let completed = false; let outcome = null;
    const verdict = myScore > incoming.score ? dp('win') : myScore < incoming.score ? dp('lose', { name: incoming.from }) : dp('draw');
    const jaya = myScore > incoming.score ? dp('jayaWin', { myScore, score: incoming.score })
      : myScore < incoming.score ? dp('jayaLose', { name: incoming.from, score: incoming.score, myScore })
      : dp('jayaDraw', { myScore });
    const recap = state.history.map(item => `<li class="${item.correct ? 'ok' : ''}">${item.correct ? '✅' : '❌'} ${escapeHtml(item.label)}</li>`).join('');
    duelStage.innerHTML = `${jayaHost(jaya, 'finish')}
      <div class="result-score">${myScore}</div>
      <h3 class="result-title">${escapeHtml(verdict)}</h3>
      <p class="duel-versus">${escapeHtml(dp('versus', { me: player.name || 'Toi', myScore, name: incoming.from, score: incoming.score }))}</p>
      <p class="result-text">${player.name ? escapeHtml(t('added', { name: player.name })) : escapeHtml(t('yourNickname'))}</p>
      ${nameFormHtml()}
      <div class="result-unlocks"></div>
      <p class="ranking-note duel-server-note" aria-live="polite"></p>
      ${recap ? `<h4>${escapeHtml(t('recap'))}</h4><ol class="result-recap">${recap}</ol>` : ''}
      <div class="result-actions">
        <button class="primary-action" data-action="revenge" type="button">${escapeHtml(dp('revenge'))}</button>
        <button class="secondary-action" data-action="new-duel" type="button">${escapeHtml(dp('newDuel'))}</button>
        <a class="secondary-action" href="/" target="_blank" rel="noopener">${escapeHtml(t('listenRadio'))}</a>
      </div>
      ${shareButtonsHtml()}`;
    bindShareButtons(duelStage, dp('resultShareText', { myScore, score: incoming.score, name: incoming.from }), 'https://www.technorizon.fr/jeux-musicaux.html');
    duelStage.querySelector('[data-action="revenge"]').addEventListener('click', () => startDuelCreate(incoming.token));
    duelStage.querySelector('[data-action="new-duel"]').addEventListener('click', () => startDuelCreate(''));
    const finish = () => {
      if (completed || !player.name) return;
      const note = duelStage.querySelector('.duel-server-note');
      if (counted && player.name.toLocaleLowerCase() === incoming.from.toLocaleLowerCase()) {
        if (note) note.textContent = dp('sameName');
        return;
      }
      completed = true;
      player.duel = player.duel || { created: 0, played: 0, wins: 0 };
      if (counted) {
        player.duel.played = (player.duel.played || 0) + 1;
        if (myScore > incoming.score) player.duel.wins = (player.duel.wins || 0) + 1;
        markDuelPlayed(incoming.token);
      }
      outcome = completeGame(dp('duelTitle'), myScore, { correct: myCorrect, total: 5, historyKey: 'duel' });
      const unlocks = duelStage.querySelector('.result-unlocks');
      if (unlocks) unlocks.innerHTML = unlocksHtml(outcome);
      const versus = duelStage.querySelector('.duel-versus');
      if (versus) versus.textContent = dp('versus', { me: player.name, myScore, name: incoming.from, score: incoming.score });
      if (counted) {
        duelServer({ action: 'result', token: incoming.token, name: player.name, score: myScore, correct: myCorrect })
          .then(data => { if (note) note.textContent = data ? dp('serverOk') : dp('serverPending'); });
      }
    };
    const form = duelStage.querySelector('.result-name-form');
    if (form) form.addEventListener('submit', event => {
      event.preventDefault();
      const name = cleanName(form.querySelector('input').value);
      if (!name) return;
      player.name = name; saveState(); form.remove();
      duelStage.querySelector('.result-text').textContent = t('added', { name: player.name });
      finish();
    });
    finish();
  }

  // ===== Mode soirée : 2 à 6 joueurs, même téléphone =====
  const PARTY_SETUP_KEY = 'technorizon-party-setup-v1';
  let partySetup = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PARTY_SETUP_KEY) || '{}');
      const names = Array.isArray(saved.names) ? saved.names.slice(0, 6).map(n => cleanName(String(n || ''))) : [];
      while (names.length < 4) names.push('');
      return { count: Math.min(6, Math.max(2, Number(saved.count) || 4)), names, teams: Boolean(saved.teams) };
    } catch { return { count: 4, names: ['', '', '', ''], teams: false }; }
  })();
  function savePartySetup() { try { localStorage.setItem(PARTY_SETUP_KEY, JSON.stringify(partySetup)); } catch {} }
  function partyNames() {
    const seen = new Map();
    return partySetup.names.slice(0, partySetup.count).map((name, i) => {
      let clean = cleanName(name) || dp('playerN', { n: i + 1 });
      const key = clean.toLocaleLowerCase();
      if (seen.has(key)) clean = (clean + ' ' + (i + 1)).slice(0, 18);
      seen.set(clean.toLocaleLowerCase(), true);
      return clean;
    });
  }
  function renderPartySetup() {
    if (!partyStage) return;
    $('#party-round').textContent = '0 / 0'; $('#party-score').textContent = '0 pts';
    const names = partySetup.names;
    partyStage.innerHTML = `${jayaHost(dp('partyLead'))}
      <div class="party-count"><span>${escapeHtml(dp('players'))} : <strong>${partySetup.count}</strong></span>
        <button class="secondary-action" type="button" data-party-count="-1" ${partySetup.count <= 2 ? 'disabled' : ''}>${escapeHtml(dp('removePlayer'))}</button>
        <button class="secondary-action" type="button" data-party-count="1" ${partySetup.count >= 6 ? 'disabled' : ''}>${escapeHtml(dp('addPlayer'))}</button></div>
      <div class="party-names">${Array.from({ length: partySetup.count }, (_, i) => `
        <label class="party-name"><span>${escapeHtml(dp('playerN', { n: i + 1 }))}${partySetup.teams ? ' · ' + escapeHtml(i % 2 ? dp('teamB') : dp('teamA')) : ''}</span>
        <input type="text" maxlength="18" autocomplete="off" data-party-name="${i}" value="${escapeHtml(names[i] || (i === 0 ? player.name : ''))}" placeholder="${escapeHtml(dp('playerN', { n: i + 1 }))}"></label>`).join('')}
      </div>
      <label class="party-teams"><input type="checkbox" id="party-teams" ${partySetup.teams ? 'checked' : ''}> ${escapeHtml(dp('teams'))}</label>
      <p class="result-text">${escapeHtml(dp('partyNote'))}</p>
      <button class="primary-action" id="party-start" type="button">${escapeHtml(dp('startParty'))}</button>`;
    const syncNames = () => partyStage.querySelectorAll('[data-party-name]').forEach(input => { partySetup.names[Number(input.dataset.partyName)] = cleanName(input.value); });
    partyStage.querySelectorAll('[data-party-count]').forEach(button => button.addEventListener('click', () => {
      syncNames();
      partySetup.count = Math.min(6, Math.max(2, partySetup.count + Number(button.dataset.partyCount)));
      while (partySetup.names.length < partySetup.count) partySetup.names.push('');
      savePartySetup(); renderPartySetup();
    }));
    partyStage.querySelector('#party-teams').addEventListener('change', event => { syncNames(); partySetup.teams = event.target.checked; savePartySetup(); renderPartySetup(); });
    partyStage.querySelector('#party-start').addEventListener('click', () => { syncNames(); savePartySetup(); startParty(); });
  }
  function partyScoreboard(names, teams, scores) {
    return `<div class="party-scoreboard">${names.map((name, i) => `<span class="party-chip${teams ? (i % 2 ? ' team-b' : ' team-a') : ''}">${escapeHtml(name)} · <strong>${scores[i]} pts</strong></span>`).join('')}</div>`;
  }
  function startParty() {
    stopDuelAudio(); stopBlindAudio(); stopDailyAudio();
    const names = partyNames(); const teams = partySetup.teams;
    const seed = randomToken(10);
    const perPlayer = 3; const total = names.length * perPlayer;
    const owners = Array.from({ length: total }, (_, i) => i % names.length);
    runMixedGame({
      stage: partyStage, audio: partyAudio, questions: partyQuestions(seed, total, 0), owners,
      scoreNode: $('#party-score'), roundNode: $('#party-round'), fallbackSeed: 'party-' + seed,
      headerFor: (index, state) => `<p class="duel-turn">🎉 ${escapeHtml(dp('turnOf', { name: names[owners[index]] }))}${teams ? ' · ' + escapeHtml(owners[index] % 2 ? dp('teamB') : dp('teamA')) : ''}</p>${partyScoreboard(names, teams, state.scores)}`,
      onFinish: state => renderPartyFinal(names, teams, seed, state)
    });
  }
  function renderPartyFinal(names, teams, seed, mainState) {
    const ranked = names.map((name, i) => ({ name, i, score: mainState.scores[i], correct: mainState.corrects[i] }))
      .sort((a, b) => b.score - a.score || b.correct - a.correct || a.i - b.i);
    let finalists;
    if (teams) {
      const bestOf = parity => ranked.find(entry => entry.i % 2 === parity);
      finalists = [bestOf(0), bestOf(1)].filter(Boolean);
      if (finalists.length < 2) finalists = ranked.slice(0, 2);
    } else finalists = ranked.slice(0, 2);
    partyStage.innerHTML = `${jayaHost(dp('finalJaya', { a: finalists[0].name, b: finalists[1].name }))}
      <h3 class="result-title">🔥 ${escapeHtml(dp('finalTitle'))}</h3>
      ${partyScoreboard(names, teams, mainState.scores)}
      <ol class="ranking-list party-ranking">${ranked.map((entry, i) => `<li><span class="ranking-rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="ranking-name">${escapeHtml(entry.name)}${teams ? ' · ' + escapeHtml(entry.i % 2 ? dp('teamB') : dp('teamA')) : ''}</span><strong class="ranking-points">${entry.score} pts</strong></li>`).join('')}</ol>
      <div class="result-actions"><button class="primary-action" id="party-final-start" type="button">${escapeHtml(dp('finalBtn'))}</button></div>`;
    $('#party-final-start').addEventListener('click', () => {
      const owners = Array.from({ length: 6 }, (_, i) => finalists[i % 2].i);
      runMixedGame({
        stage: partyStage, audio: partyAudio, questions: partyQuestions(seed, 6, 7), owners,
        multipliers: [2, 2, 2, 2, 2, 2],
        initialScores: mainState.scores, initialCorrects: mainState.corrects,
        scoreNode: $('#party-score'), roundNode: $('#party-round'), fallbackSeed: 'party-final-' + seed,
        headerFor: (index, state) => `<p class="duel-turn">🔥 ${escapeHtml(dp('finalTitle'))} · ${escapeHtml(dp('turnOf', { name: names[owners[index]] }))}</p>${partyScoreboard(names, teams, state.scores)}`,
        onFinish: state => renderPartyPodium(names, teams, state)
      });
    });
  }
  function renderPartyPodium(names, teams, state) {
    const ranked = names.map((name, i) => ({ name, i, score: state.scores[i], correct: state.corrects[i] }))
      .sort((a, b) => b.score - a.score || b.correct - a.correct || a.i - b.i);
    const winner = ranked[0];
    const teamTotals = teams ? [0, 1].map(parity => names.reduce((sum, _, i) => sum + (i % 2 === parity ? state.scores[i] : 0), 0)) : null;
    player.party = player.party || { played: 0 };
    player.party.played = (player.party.played || 0) + 1;
    const outcome = completeGame(dp('partyTitle'), 0, { correct: 0, total: 0, historyKey: 'party' });
    partyStage.innerHTML = `${jayaHost(dp('winnerJaya', { name: winner.name, score: winner.score }), 'finish')}
      <h3 class="result-title">🏆 ${escapeHtml(dp('podium'))}</h3>
      <ol class="ranking-list party-ranking">${ranked.map((entry, i) => `<li class="${i === 0 ? 'is-me' : ''}"><span class="ranking-rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="ranking-name">${escapeHtml(entry.name)}${teams ? ' · ' + escapeHtml(entry.i % 2 ? dp('teamB') : dp('teamA')) : ''} · ${escapeHtml(dp('correctOf', { correct: entry.correct }))}</span><strong class="ranking-points">${entry.score} pts</strong></li>`).join('')}</ol>
      ${teams ? `<p class="duel-versus">${escapeHtml(dp('teamWin', { team: teamTotals[0] >= teamTotals[1] ? dp('teamA') : dp('teamB'), score: Math.max(...teamTotals) }))} · ${escapeHtml(dp('teamA'))} ${teamTotals[0]} pts · ${escapeHtml(dp('teamB'))} ${teamTotals[1]} pts</p>` : ''}
      <div class="result-unlocks">${unlocksHtml(outcome)}</div>
      <div class="result-actions">
        <button class="primary-action" data-action="replay-party" type="button">${escapeHtml(dp('replayParty'))}</button>
        <button class="secondary-action" data-action="new-party" type="button">${escapeHtml(dp('newParty'))}</button>
        <a class="secondary-action" href="/" target="_blank" rel="noopener">${escapeHtml(t('listenRadio'))}</a>
      </div>
      ${shareButtonsHtml()}`;
    bindShareButtons(partyStage, dp('sharePartyText', { name: winner.name, score: winner.score }), 'https://www.technorizon.fr/jeux-musicaux.html');
    partyStage.querySelector('[data-action="replay-party"]').addEventListener('click', startParty);
    partyStage.querySelector('[data-action="new-party"]').addEventListener('click', renderPartySetup);
  }
  document.querySelectorAll('[data-home-game="duel"], [data-home-game="party"]').forEach(card => {
    card.addEventListener('click', () => openGamePanel(card.dataset.homeGame));
  });
  renderDuelIntro();
  renderPartySetup();
  const incomingDuel = parseDuelPayload(window.location.hash || '');
  if (incomingDuel) renderDuelChallenge(incomingDuel);
  window.addEventListener('hashchange', () => {
    const next = parseDuelPayload(window.location.hash || '');
    if (next) renderDuelChallenge(next);
  });


  // ===== Chantier 7 : lien direct avec la radio et les émissions =====
  // Lecture seule de l'API publique existante, lecture du flux existant
  // uniquement dans le mini-lecteur de cette page. Aucun changement du flux,
  // d'AzuraCast, du DNS ni du lecteur principal de la page d'accueil.
  const RADIO_STREAM = 'https://radio.technorizon.fr/listen/technorizon/radio.mp3';
  const RADIO_COPY = {
    fr: { live:'EN DIRECT', loading:'Chargement du titre en cours…', slogan:'La musique sans frontières',
      unavailable:'Titre en cours momentanément indisponible', unavailableHelp:'Le direct reste écoutable avec le bouton lecture. Réessaie dans un instant pour le jeu du titre.',
      mystery:'Titre mystère…', mysteryArtist:'Écoute bien, Jaya garde le secret 🤫',
      play:'Écouter le direct Technorizon', pause:'Mettre le direct en pause', guessBtn:'🎧 Reconnaître ce titre',
      nowShow:'Émission / playlist en cours', nextShow:'Prochaine émission défi', listeners:'Auditeurs connectés',
      jayaIntro:'On est en direct sur Technorizon.fr ! Écoute le titre qui passe, reconnais-le, puis relève le défi de l’émission 📻',
      jayaGuess:'Chut… le titre qui passe maintenant, c’est lequel ? Tu as 20 secondes, je masque la réponse dans le mini-lecteur 🤫',
      jayaShow:'Défi {show} : 5 questions dans l’univers de l’émission. 300 pts ou plus et tu pourras demander un titre via les dédicaces 🏆',
      jayaShowNext:'{show} arrive {when}. En attendant, je te lance le défi de préparation dans son univers 🏆',
      startGuess:'🎧 Reconnaître le titre qui passe', startShow:'🏆 Défi {show}', already:'Tu as déjà joué pour ce titre. Le prochain titre arrive bientôt, reste à l’écoute !',
      correct:'Bravo, oreille du direct !', wrong:'Raté, mais beau réflexe !', timeUp:'Temps écoulé !', was:'C’était {artist} — {title}',
      points:'+{points} pts ajoutés à ton profil', noPoints:'Aucun point cette fois, le prochain titre est pour toi.',
      listen:'▶ Écouter le direct', request:'🎧 Demander ce titre', nextTrack:'Attendre le prochain titre',
      changed:'Le titre vient de changer pendant ta réponse : manche annulée sans perte de points. Nouveau titre, nouvelle chance !',
      questionArtist:'Qui interprète « {title} » ?', questionTitle:'Quel titre de {artist} figure dans l’univers {show} ?',
      showDone:'Défi {show} terminé : {score} pts', podium:'Ton podium radio (sur cet appareil)',
      podiumEmpty:'Aucun score radio pour le moment : sois le premier sur ton podium !',
      winner:'🏆 Gagnant du défi ! Choisis le titre que tu veux demander, je le copie et j’ouvre les dédicaces. La diffusion suit les règles habituelles de la radio.',
      notWinner:'300 pts ou plus pour débloquer la demande de titre du gagnant. Rejoue, tu y es presque !',
      requestLabel:'Titre à demander', requestBtn:'Copier et ouvrir les dédicaces', replayShow:'Rejouer le défi',
      today:'aujourd’hui à {time}', tomorrow:'demain à {time}', inDays:'{day} à {time}',
      scheduleNote:'Grille Europe/Paris : Back In Time lun.–ven. 18 h–20 h, Technorizon Club jeu.–ven. 20 h–minuit, Technorizon Furax sam. 20 h–minuit.',
      directScore:'Direct' },
    en: { live:'LIVE', loading:'Loading the current track…', slogan:'Music without borders',
      unavailable:'Current track temporarily unavailable', unavailableHelp:'The live stream still plays with the play button. Try again in a moment for the track game.',
      mystery:'Mystery track…', mysteryArtist:'Listen closely, Jaya keeps the secret 🤫',
      play:'Listen to Technorizon live', pause:'Pause the live stream', guessBtn:'🎧 Name this track',
      nowShow:'Current show / playlist', nextShow:'Next challenge show', listeners:'Listeners connected',
      jayaIntro:'We are live on Technorizon.fr! Listen to the track playing now, name it, then take the show challenge 📻',
      jayaGuess:'Shh… which track is playing right now? You have 20 seconds, I am hiding the answer in the mini-player 🤫',
      jayaShow:'{show} challenge: 5 questions from the show universe. 300 pts or more and you can request a track through dedications 🏆',
      jayaShowNext:'{show} starts {when}. Meanwhile, here is the warm-up challenge from its universe 🏆',
      startGuess:'🎧 Name the track playing now', startShow:'🏆 {show} challenge', already:'You already played for this track. The next track is coming soon, stay tuned!',
      correct:'Well done, live ear!', wrong:'Missed it, but great reflex!', timeUp:'Time up!', was:'It was {artist} — {title}',
      points:'+{points} pts added to your profile', noPoints:'No points this time, the next track is yours.',
      listen:'▶ Listen live', request:'🎧 Request this track', nextTrack:'Wait for the next track',
      changed:'The track changed while you were answering: round cancelled with no points lost. New track, new chance!',
      questionArtist:'Who performs “{title}”?', questionTitle:'Which {artist} track belongs to the {show} universe?',
      showDone:'{show} challenge finished: {score} pts', podium:'Your radio podium (on this device)',
      podiumEmpty:'No radio score yet: be the first on your podium!',
      winner:'🏆 Challenge winner! Choose the track you want to request, I will copy it and open dedications. Airplay follows the usual radio rules.',
      notWinner:'300 pts or more unlocks the winner track request. Play again, you are almost there!',
      requestLabel:'Track to request', requestBtn:'Copy and open dedications', replayShow:'Play the challenge again',
      today:'today at {time}', tomorrow:'tomorrow at {time}', inDays:'{day} at {time}',
      scheduleNote:'Europe/Paris schedule: Back In Time Mon–Fri 18:00–20:00, Technorizon Club Thu–Fri 20:00–midnight, Technorizon Furax Sat 20:00–midnight.',
      directScore:'Live' }
  };
  const rc7 = (key, vars = {}) => ((RADIO_COPY[lang] || RADIO_COPY.en)[key] || key).replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '');
  const radioStage = $('#radio-stage');
  const radioAudio = $('#radio-mini-audio');
  const radioState = { now: null, history: [], playlist: '', listeners: null, live: false, streamer: '',
    guessing: false, guessKey: '', guessTimer: null, show: null, showIndex: 0, showScore: 0,
    showQuestions: [], showCorrect: 0, showTimer: null, showStartedAt: 0, lastKey: '' };
  const cleanRadioText = value => String(value || '').replace(/\s+/g, ' ').trim();
  const radioTrackLabel = track => track ? `${cleanRadioText(track.artist)} — ${cleanRadioText(track.title)}` : '';
  const radioTrackKey = now => now ? String(now.sh_id || '') + '|' + normKey(now.song && now.song.artist) + '|' + normKey(now.song && now.song.title) : '';

  function parisParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const get = type => (parts.find(part => part.type === type) || {}).value || '';
    const days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
    return { day: days[get('weekday')] ?? 1, hour: Number(get('hour')) || 0, minute: Number(get('minute')) || 0 };
  }
  // Émissions défi connues de la grille Technorizon (affiches du site).
  function showAt(day, minutes) {
    const backDecades = { 1: '80s', 2: '90s', 3: '2000s', 4: '2010s', 5: '2020s' };
    if (day >= 1 && day <= 5 && minutes >= 18 * 60 && minutes < 20 * 60)
      return { id: 'backintime', name: `Back In Time ${decadeLabel(backDecades[day])}`, pack: 'backintime', decade: backDecades[day], start: 18 * 60, end: 20 * 60 };
    if ((day === 4 || day === 5) && minutes >= 20 * 60)
      return { id: 'club', name: 'Technorizon Club', pack: 'club', decade: 'all', start: 20 * 60, end: 24 * 60 };
    if (day === 6 && minutes >= 20 * 60)
      return { id: 'furax', name: 'Technorizon Furax', pack: 'furax', decade: 'all', start: 20 * 60, end: 24 * 60 };
    return null;
  }
  function currentAndNextShow(date = new Date()) {
    const { day, hour, minute } = parisParts(date);
    const minutes = hour * 60 + minute;
    const current = showAt(day, minutes);
    for (let offset = 0; offset <= 7; offset++) {
      const d = (day + offset) % 7;
      const starts = [];
      if (d >= 1 && d <= 5) starts.push(18 * 60);
      if (d === 4 || d === 5 || d === 6) starts.push(20 * 60);
      for (const start of starts.sort((a, b) => a - b)) {
        if (offset === 0 && start <= minutes) continue;
        const show = showAt(d, start);
        if (show) return { current, next: { ...show, dayOffset: offset, startMinutes: start } };
      }
    }
    return { current, next: null };
  }
  function showWhenLabel(next) {
    if (!next) return '';
    const time = `${String(Math.floor(next.startMinutes / 60)).padStart(2, '0')} h ${String(next.startMinutes % 60).padStart(2, '0')}`;
    if (next.dayOffset === 0) return rc7('today', { time });
    if (next.dayOffset === 1) return rc7('tomorrow', { time });
    const dayName = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB',
      { timeZone: 'Europe/Paris', weekday: 'long' }).format(new Date(Date.now() + next.dayOffset * 86400000));
    return rc7('inDays', { day: dayName, time });
  }
  function radioPodium() {
    try { const list = JSON.parse(localStorage.getItem('technorizon-radio-podium-v1') || '[]'); return Array.isArray(list) ? list : []; }
    catch { return []; }
  }
  function saveRadioPodium(entry) {
    const list = [...radioPodium(), entry].sort((a, b) => b.score - a.score).slice(0, 5);
    try { localStorage.setItem('technorizon-radio-podium-v1', JSON.stringify(list)); } catch {}
    return list;
  }
  function radioPodiumHtml() {
    const list = radioPodium();
    const rows = list.length ? list.map((row, index) => {
      const medals = ['🥇', '🥈', '🥉'];
      return `<li><span class="ranking-rank">${medals[index] || index + 1}</span><span class="ranking-name">${escapeHtml(row.name || 'Joueur')} · ${escapeHtml(row.show || '')}</span><strong class="ranking-points">${Number(row.score) || 0} pts</strong></li>`;
    }).join('') : `<li><span class="ranking-name">${escapeHtml(rc7('podiumEmpty'))}</span></li>`;
    return `<div class="radio-podium"><h3>🏆 ${escapeHtml(rc7('podium'))}</h3><ol class="ranking-list">${rows}</ol></div>`;
  }
  function renderRadioShowInfo() {
    const node = $('#radio-show-info');
    if (!node) return;
    const { current, next } = currentAndNextShow();
    const playlist = cleanRadioText(radioState.playlist);
    const nowName = radioState.live && radioState.streamer ? radioState.streamer
      : (current ? current.name : (playlist || 'Technorizon.fr'));
    const nextText = next ? `${next.name} · ${showWhenLabel(next)}` : 'Technorizon.fr · 24h/7';
    node.innerHTML = `
      <div class="radio-show-card"><span class="eyebrow">📻 ${escapeHtml(rc7('nowShow'))}</span><strong>${escapeHtml(nowName)}</strong><span>${escapeHtml(rc7('scheduleNote'))}</span></div>
      <div class="radio-show-card"><span class="eyebrow">🏆 ${escapeHtml(rc7('nextShow'))}</span><strong>${escapeHtml(nextText)}</strong><span>${escapeHtml(current ? rc7('jayaShow', { show: current.name }) : (next ? rc7('jayaShowNext', { show: next.name, when: showWhenLabel(next) }) : ''))}</span></div>
      <div class="radio-show-card"><span class="eyebrow">🎧 ${escapeHtml(rc7('listeners'))}</span><strong>${radioState.listeners == null ? '—' : escapeHtml(String(radioState.listeners))}</strong><span>Technorizon.fr · ${escapeHtml(rc7('slogan'))}</span></div>`;
  }
  function renderMiniPlayer() {
    const titleNode = $('#radio-mini-title'); const artistNode = $('#radio-mini-artist');
    const showNode = $('#radio-mini-show'); const artNode = $('#radio-mini-art');
    const fill = $('#radio-mini-progress-fill');
    if (!titleNode) return;
    const song = radioState.now && radioState.now.song;
    const { current } = currentAndNextShow();
    const showName = radioState.live && radioState.streamer ? radioState.streamer
      : (current ? current.name : (cleanRadioText(radioState.playlist) || 'Technorizon.fr'));
    if (showNode) showNode.innerHTML = `<span class="radio-live-dot" aria-hidden="true"></span> ${escapeHtml(rc7('live'))} · ${escapeHtml(showName)}`;
    if (radioState.guessing) {
      titleNode.textContent = rc7('mystery'); artistNode.textContent = rc7('mysteryArtist');
      if (artNode) { artNode.src = '/ImageLogoFinal.png'; artNode.classList.add('is-mystery'); }
    } else if (song && (song.title || song.artist)) {
      titleNode.textContent = cleanRadioText(song.title) || 'Technorizon.fr';
      artistNode.textContent = cleanRadioText(song.artist) || rc7('slogan');
      if (artNode) {
        artNode.classList.remove('is-mystery');
        const art = /^https:\/\//.test(song.art || '') ? song.art : '/ImageLogoFinal.png';
        if (artNode.src !== art) artNode.src = art;
        artNode.onerror = () => { artNode.src = '/ImageLogoFinal.png'; };
      }
    } else {
      titleNode.textContent = rc7('unavailable'); artistNode.textContent = rc7('slogan');
      if (artNode) { artNode.src = '/ImageLogoFinal.png'; artNode.classList.remove('is-mystery'); }
    }
    if (fill) {
      const duration = Number(radioState.now && radioState.now.duration) || 0;
      const elapsed = Number(radioState.now && radioState.now.elapsed) || 0;
      fill.style.width = duration > 0 ? Math.min(100, Math.round(elapsed / duration * 100)) + '%' : '0%';
    }
    renderRadioShowInfo();
  }
  async function fetchNowPlaying() {
    const urls = ['/api/nowplaying/technorizon', 'https://radio.technorizon.fr/api/nowplaying/technorizon'];
    for (const url of urls) {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) continue;
        const data = await response.json();
        if (data && data.now_playing && data.now_playing.song) return data;
      } catch {}
    }
    return null;
  }
  async function refreshNowPlaying() {
    const data = await fetchNowPlaying();
    if (!data) { renderMiniPlayer(); return; }
    const previousKey = radioState.lastKey;
    radioState.now = data.now_playing;
    radioState.history = Array.isArray(data.song_history) ? data.song_history : [];
    radioState.playlist = data.now_playing.playlist || '';
    radioState.listeners = data.listeners && typeof data.listeners.current === 'number' ? data.listeners.current : null;
    radioState.live = Boolean(data.live && data.live.is_live);
    radioState.streamer = cleanRadioText(data.live && data.live.streamer_name);
    radioState.lastKey = radioTrackKey(radioState.now);
    if (radioState.guessing && previousKey && radioState.lastKey !== radioState.guessKey) {
      cancelRadioGuess(true);
      return;
    }
    renderMiniPlayer();
    updateRadioMediaSession();
  }
  function updateRadioMediaSession() {
    if (!('mediaSession' in navigator) || !radioAudio || radioAudio.paused) return;
    const song = radioState.now && radioState.now.song;
    try {
      navigator.mediaSession.metadata = new MediaMetadata(radioState.guessing
        ? { title: rc7('mystery'), artist: 'Technorizon.fr · ' + rc7('slogan'), artwork: [{ src: '/ImageLogoFinal.png', sizes: '512x512', type: 'image/png' }] }
        : { title: song ? radioTrackLabel(song) : 'Technorizon.fr', artist: 'Technorizon.fr · ' + rc7('slogan'),
            artwork: [{ src: (song && /^https:\/\//.test(song.art || '')) ? song.art : '/ImageLogoFinal.png', sizes: '512x512', type: 'image/png' }] });
    } catch {}
  }
  function renderRadioPlayButton() {
    const button = $('#radio-mini-play');
    if (!button || !radioAudio) return;
    const playing = !radioAudio.paused;
    button.textContent = playing ? '❚❚' : '▶';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? rc7('pause') : rc7('play'));
  }
  async function playRadio() {
    if (!radioAudio) return;
    // Reconnexion fraîche au direct à chaque reprise, comme le lecteur du site.
    radioAudio.src = RADIO_STREAM + '?t=' + Date.now();
    try { await radioAudio.play(); } catch {}
    renderRadioPlayButton(); updateRadioMediaSession();
  }
  function pauseRadio() {
    if (!radioAudio) return;
    radioAudio.pause(); renderRadioPlayButton();
  }
  function openRadioPanel() {
    document.querySelector('.game-tab[data-game="radio"]')?.click();
    $('#game-radio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function radioIntroHtml() {
    const { current, next } = currentAndNextShow();
    const show = current || next;
    return `${jayaHost(rc7('jayaIntro'))}
      <div class="radio-actions">
        <button class="primary-action" type="button" data-radio-action="guess">${escapeHtml(rc7('startGuess'))}</button>
        ${show ? `<button class="secondary-action" type="button" data-radio-action="show">${escapeHtml(rc7('startShow', { show: show.name }))}</button>` : ''}
        <button class="secondary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button>
      </div>
      ${radioPodiumHtml()}`;
  }
  function renderRadioIntro() {
    if (!radioStage || radioState.guessing || radioState.showQuestions.length) return;
    radioStage.innerHTML = radioIntroHtml();
    bindRadioActions(radioStage);
    renderRadioShowInfo();
  }
  function bindRadioActions(stage) {
    stage.querySelectorAll('[data-radio-action]').forEach(button => button.addEventListener('click', () => {
      const action = button.dataset.radioAction;
      if (action === 'guess') startRadioGuess();
      else if (action === 'show') startShowChallenge();
      else if (action === 'listen') playRadio();
      else if (action === 'intro') { radioState.showQuestions = []; renderRadioIntro(); }
    }));
  }
  function guessAlreadyPlayed(key) {
    try {
      const saved = JSON.parse(localStorage.getItem('technorizon-radio-guess-v1') || '{}');
      return saved.key === key;
    } catch { return false; }
  }
  function markGuessPlayed(key, correct) {
    try { localStorage.setItem('technorizon-radio-guess-v1', JSON.stringify({ key, correct, at: Date.now() })); } catch {}
  }
  function radioGuessAnswers(song) {
    const correct = radioTrackLabel(song);
    const seen = new Set([normKey(correct), normKey(song.title), normKey(song.artist)]);
    const alternatives = [];
    const historyTracks = radioState.history.map(item => item && item.song).filter(Boolean);
    for (const item of shuffle(historyTracks)) {
      if (alternatives.length >= 3) break;
      const label = radioTrackLabel(item); const key = normKey(label);
      if (!label || seen.has(key)) continue;
      seen.add(key); alternatives.push(label);
    }
    for (const item of shuffle(blindBank)) {
      if (alternatives.length >= 3) break;
      const label = `${primaryArtist(item.artist)} — ${item.title}`; const key = normKey(label);
      if (seen.has(key)) continue;
      seen.add(key); alternatives.push(label);
    }
    return shuffle([correct, ...alternatives]);
  }
  async function startRadioGuess() {
    openRadioPanel();
    await refreshNowPlaying();
    const song = radioState.now && radioState.now.song;
    if (!song || (!song.title && !song.artist)) {
      radioStage.innerHTML = `${jayaHost(rc7('unavailableHelp'), 'wrong')}
        <div class="radio-actions"><button class="primary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button>
        <button class="secondary-action" type="button" data-radio-action="intro">← Game Zone</button></div>`;
      bindRadioActions(radioStage); return;
    }
    const key = radioTrackKey(radioState.now);
    if (guessAlreadyPlayed(key)) {
      radioStage.innerHTML = `${jayaHost(rc7('already'))}
        <div class="radio-actions"><button class="primary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button>
        <button class="secondary-action" type="button" data-radio-action="show">${escapeHtml(rc7('startShow', { show: (currentAndNextShow().current || currentAndNextShow().next || {}).name || 'Technorizon' }))}</button></div>
        ${radioPodiumHtml()}`;
      bindRadioActions(radioStage); return;
    }
    playRadio();
    radioState.guessing = true; radioState.guessKey = key;
    radioState.showQuestions = [];
    const answers = radioGuessAnswers(song);
    const startedAt = Date.now();
    $('#radio-round').textContent = rc7('live'); $('#radio-score').textContent = '0 pts';
    radioStage.innerHTML = `<div class="question-wrap">${jayaHost(rc7('jayaGuess'))}
      <div class="question-timer"><span class="timer-label">⏱ 20 s</span><span class="timer-track"><span class="timer-fill"></span></span></div>
      <div class="answers">${answers.map(answer => `<button class="answer-btn" type="button" data-answer="${escapeHtml(answer)}">${escapeHtml(answer)}</button>`).join('')}</div>
      <p class="feedback" aria-live="polite"></p></div>`;
    renderMiniPlayer(); updateRadioMediaSession();
    const fill = radioStage.querySelector('.timer-fill'); const label = radioStage.querySelector('.timer-label');
    clearInterval(radioState.guessTimer);
    radioState.guessTimer = setInterval(() => {
      const left = Math.max(0, 20 - (Date.now() - startedAt) / 1000);
      if (fill) fill.style.width = (left / 20 * 100) + '%';
      if (label) label.textContent = '⏱ ' + Math.ceil(left) + ' s';
      if (left <= 0) finishRadioGuess(null, startedAt);
    }, 200);
    radioStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () =>
      finishRadioGuess(button.dataset.answer, startedAt)));
  }
  function cancelRadioGuess(changed) {
    clearInterval(radioState.guessTimer);
    radioState.guessing = false; radioState.guessKey = '';
    renderMiniPlayer(); updateRadioMediaSession();
    if (changed && radioStage) {
      radioStage.innerHTML = `${jayaHost(rc7('changed'))}
        <div class="radio-actions"><button class="primary-action" type="button" data-radio-action="guess">${escapeHtml(rc7('startGuess'))}</button>
        <button class="secondary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button></div>`;
      bindRadioActions(radioStage);
    }
  }
  function finishRadioGuess(answer, startedAt) {
    if (!radioState.guessing) return;
    clearInterval(radioState.guessTimer);
    const song = radioState.now && radioState.now.song;
    const correctLabel = song ? radioTrackLabel(song) : '';
    const correct = Boolean(answer && normKey(answer) === normKey(correctLabel));
    const seconds = Math.max(0, (Date.now() - startedAt) / 1000);
    const points = correct ? 150 + Math.max(0, Math.round((20 - seconds) / 20 * 50)) : 0;
    radioState.guessing = false;
    markGuessPlayed(radioState.guessKey, correct);
    player.radio = { ...defaultState().radio, ...(player.radio || {}) };
    player.radio.played += 1;
    if (correct) { player.radio.correct += 1; player.radio.best = Math.max(player.radio.best || 0, points); }
    let outcome = null;
    if (correct && points) outcome = completeGame('Radio en direct', points,
      { correct: 1, total: 0, bestCombo: 1, historyKey: 'radio', era: 'all' });
    else saveState();
    $('#radio-score').textContent = points + ' pts';
    const art = song && /^https:\/\//.test(song.art || '') ? song.art : '/ImageLogoFinal.png';
    radioStage.innerHTML = `${jayaHost(answer === null ? rc7('timeUp') : (correct ? rc7('correct') : rc7('wrong')), correct ? 'correct' : 'wrong')}
      <img class="radio-now-art" src="${escapeHtml(art)}" alt="" onerror="this.src='/ImageLogoFinal.png'">
      <h3 class="result-title">${escapeHtml(rc7('was', { artist: cleanRadioText(song && song.artist), title: cleanRadioText(song && song.title) }))}</h3>
      <p class="result-text">${escapeHtml(correct ? rc7('points', { points }) : rc7('noPoints'))}</p>
      <div class="result-unlocks">${unlocksHtml(outcome)}</div>
      <div class="radio-actions">
        <button class="secondary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button>
        <a class="request-track-btn" href="/dedicaces.html" target="_blank" rel="noopener" data-radio-request="${escapeHtml(correctLabel)}">${escapeHtml(rc7('request'))}</a>
        <button class="secondary-action" type="button" data-radio-action="intro">${escapeHtml(rc7('nextTrack'))}</button>
      </div>
      <p class="share-game-status" aria-live="polite"></p>${radioPodiumHtml()}`;
    bindRadioActions(radioStage); bindRadioRequestLinks(radioStage);
    renderMiniPlayer(); updateRadioMediaSession();
  }
  function bindRadioRequestLinks(stage) {
    stage.querySelectorAll('[data-radio-request]').forEach(link => link.addEventListener('click', async () => {
      const status = stage.querySelector('.share-game-status');
      try { await navigator.clipboard.writeText(link.dataset.radioRequest); if (status) status.textContent = bt('requestCopied'); }
      catch { if (status) status.textContent = bt('requestOpen'); }
    }));
  }
  function showPool(show) {
    const pack = BLIND_PACKS[show.pack] || BLIND_PACKS.all;
    let pool = blindBank.filter(track => (!pack.artists || pack.artists.has(primaryArtist(track.artist))) && (!pack.test || pack.test(track)));
    if (show.decade && show.decade !== 'all') {
      const decadePool = pool.filter(track => decadeOf(track) === show.decade);
      if (decadePool.length >= 12) pool = decadePool;
    }
    return pool.length >= 12 ? pool : blindBank;
  }
  function startShowChallenge() {
    openRadioPanel();
    const { current, next } = currentAndNextShow();
    const show = current || next;
    if (!show) { renderRadioIntro(); return; }
    radioState.guessing = false; clearInterval(radioState.guessTimer);
    const pool = showPool(show);
    const tracks = sample(pool, 5);
    radioState.show = show; radioState.showIndex = 0; radioState.showScore = 0; radioState.showCorrect = 0;
    radioState.showQuestions = tracks.map((track, index) => {
      const askArtist = index % 2 === 0;
      const correct = askArtist ? primaryArtist(track.artist) : track.title;
      const seen = new Set([normKey(correct)]);
      const alternatives = [];
      for (const item of shuffle(pool)) {
        if (alternatives.length >= 3) break;
        if (item.id === track.id) continue;
        const label = askArtist ? primaryArtist(item.artist) : item.title;
        if (seen.has(normKey(label))) continue;
        seen.add(normKey(label)); alternatives.push(label);
      }
      return { track, askArtist, correct, answers: shuffle([correct, ...alternatives]) };
    });
    renderMiniPlayer();
    showShowQuestion();
  }
  function showShowQuestion() {
    const show = radioState.show; const index = radioState.showIndex;
    const question = radioState.showQuestions[index];
    if (!show || !question) { finishShowChallenge(); return; }
    const { current, next } = currentAndNextShow();
    const intro = index === 0
      ? (current && current.id === show.id ? rc7('jayaShow', { show: show.name })
        : rc7('jayaShowNext', { show: show.name, when: next ? showWhenLabel(next) : '' })) : '';
    $('#radio-round').textContent = `${index + 1} / 5`;
    $('#radio-score').textContent = radioState.showScore + ' pts';
    radioState.showStartedAt = Date.now();
    const text = question.askArtist
      ? rc7('questionArtist', { title: question.track.title })
      : rc7('questionTitle', { artist: primaryArtist(question.track.artist), show: show.name });
    radioStage.innerHTML = `<div class="question-wrap">${jayaHost(intro || text)}
      ${intro ? `<p class="question-title">${escapeHtml(text)}</p>` : ''}
      <div class="question-timer"><span class="timer-label">⏱ 15 s</span><span class="timer-track"><span class="timer-fill"></span></span></div>
      <div class="answers">${question.answers.map(answer => `<button class="answer-btn" type="button" data-answer="${escapeHtml(answer)}">${escapeHtml(answer)}</button>`).join('')}</div>
      <p class="feedback" aria-live="polite"></p></div>`;
    const fill = radioStage.querySelector('.timer-fill'); const label = radioStage.querySelector('.timer-label');
    clearInterval(radioState.showTimer);
    radioState.showTimer = setInterval(() => {
      const left = Math.max(0, 15 - (Date.now() - radioState.showStartedAt) / 1000);
      if (fill) fill.style.width = (left / 15 * 100) + '%';
      if (label) label.textContent = '⏱ ' + Math.ceil(left) + ' s';
      if (left <= 0) answerShowQuestion(null);
    }, 200);
    radioStage.querySelectorAll('.answer-btn').forEach(button => button.addEventListener('click', () =>
      answerShowQuestion(button.dataset.answer)));
  }
  function answerShowQuestion(answer) {
    clearInterval(radioState.showTimer);
    const question = radioState.showQuestions[radioState.showIndex];
    if (!question) return;
    const correct = Boolean(answer && normKey(answer) === normKey(question.correct));
    const seconds = Math.max(0, (Date.now() - radioState.showStartedAt) / 1000);
    const points = correct ? 100 + Math.max(0, Math.round((15 - seconds) / 15 * 50)) : 0;
    radioState.showScore += points; if (correct) radioState.showCorrect += 1;
    radioStage.querySelectorAll('.answer-btn').forEach(button => {
      button.disabled = true;
      if (normKey(button.dataset.answer) === normKey(question.correct)) button.classList.add('correct');
      else if (answer && button.dataset.answer === answer) button.classList.add('wrong');
    });
    const feedback = radioStage.querySelector('.feedback');
    if (feedback) {
      feedback.className = 'feedback ' + (correct ? 'good' : 'bad');
      feedback.textContent = (answer === null ? rc7('timeUp') + ' ' : '') +
        rc7('was', { artist: primaryArtist(question.track.artist), title: question.track.title }) +
        (points ? ' · +' + points + ' pts' : '');
    }
    setJayaReaction(radioStage, correct, 0);
    $('#radio-score').textContent = radioState.showScore + ' pts';
    setTimeout(() => { radioState.showIndex += 1; showShowQuestion(); }, 1600);
  }
  function finishShowChallenge() {
    const show = radioState.show; const score = radioState.showScore;
    const correctCount = radioState.showCorrect || 0;
    player.radio = { ...defaultState().radio, ...(player.radio || {}) };
    player.radio.showPlayed += 1;
    const winner = score >= 300;
    if (winner) player.radio.showWins += 1;
    player.radio.best = Math.max(player.radio.best || 0, score);
    const outcome = score ? completeGame('Défi émission ' + (show ? show.name : 'Technorizon'), score,
      { correct: correctCount, total: 5, bestCombo: 0, historyKey: 'radio-show', era: 'all' }) : (saveState(), null);
    if (player.name && score) saveRadioPodium({ name: player.name, score, show: show ? show.name : 'Technorizon', at: Date.now() });
    const discovered = radioState.showQuestions.map(q => `${primaryArtist(q.track.artist)} — ${q.track.title}`);
    const requestValue = discovered[0] || radioTrackLabel(radioState.now && radioState.now.song);
    radioStage.innerHTML = `${jayaHost(rc7('showDone', { show: show ? show.name : 'Technorizon', score }), winner ? 'finish' : 'ask')}
      <div class="result-score">${score}</div>
      <p class="result-text">${escapeHtml(winner ? rc7('winner') : rc7('notWinner'))}</p>
      <div class="result-unlocks">${unlocksHtml(outcome)}</div>
      ${winner ? `<form class="radio-request" id="radio-request-form">
        <label for="radio-request-title">${escapeHtml(rc7('requestLabel'))}</label>
        <input id="radio-request-title" maxlength="120" value="${escapeHtml(requestValue)}">
        <button class="primary-action" type="submit">${escapeHtml(rc7('requestBtn'))}</button>
      </form>` : ''}
      <div class="radio-actions">
        <button class="primary-action" type="button" data-radio-action="show">${escapeHtml(rc7('replayShow'))}</button>
        <button class="secondary-action" type="button" data-radio-action="guess">${escapeHtml(rc7('startGuess'))}</button>
        <button class="secondary-action" type="button" data-radio-action="listen">${escapeHtml(rc7('listen'))}</button>
      </div>
      <p class="share-game-status" aria-live="polite"></p>${radioPodiumHtml()}`;
    radioState.showQuestions = [];
    bindRadioActions(radioStage);
    const form = radioStage.querySelector('#radio-request-form');
    if (form) form.addEventListener('submit', async event => {
      event.preventDefault();
      const value = cleanRadioText(form.querySelector('input').value);
      const status = radioStage.querySelector('.share-game-status');
      try { await navigator.clipboard.writeText(value); if (status) status.textContent = bt('requestCopied'); }
      catch { if (status) status.textContent = bt('requestOpen'); }
      window.open('/dedicaces.html', '_blank', 'noopener');
    });
  }
  // Mini-lecteur : un seul son à la fois sur la page jeux.
  document.addEventListener('play', event => {
    if (event.target && event.target.tagName === 'AUDIO' && event.target !== radioAudio && radioAudio && !radioAudio.paused) pauseRadio();
  }, true);
  $('#radio-mini-play')?.addEventListener('click', () => { if (radioAudio.paused) playRadio(); else pauseRadio(); });
  $('#radio-mini-guess')?.addEventListener('click', startRadioGuess);
  const volumeNode = $('#radio-mini-volume');
  if (volumeNode && radioAudio) {
    radioAudio.volume = Number(volumeNode.value) / 100;
    volumeNode.addEventListener('input', () => { radioAudio.volume = Number(volumeNode.value) / 100; });
  }
  if (radioAudio) {
    radioAudio.addEventListener('playing', renderRadioPlayButton);
    radioAudio.addEventListener('pause', renderRadioPlayButton);
    radioAudio.addEventListener('error', renderRadioPlayButton);
  }
  document.querySelectorAll('[data-home-game="radio"]').forEach(card =>
    card.addEventListener('click', () => { openRadioPanel(); renderRadioIntro(); }));
  document.querySelector('.game-tab[data-game="radio"]')?.addEventListener('click', renderRadioIntro);
  if (typeof drawQr === 'function') {
    drawQr($('#qr-games'), 'https://www.technorizon.fr/jeux-musicaux.html');
    drawQr($('#qr-radio'), 'https://www.technorizon.fr/');
  }
  renderRadioIntro(); renderMiniPlayer(); renderRadioPlayButton();
  refreshNowPlaying();
  setInterval(() => { if (!document.hidden) refreshNowPlaying(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshNowPlaying(); });


  // ===== Chantier 8 : lots partenaires (préparation seulement) =====
  // Aucun concours lancé, aucun lot promis, aucune date ni gain inventé.
  // On prépare : pseudo protégé par code personnel local, consentement de
  // contact explicite et séparé (gardé sur l'appareil tant qu'aucun
  // concours n'est actif), règlement type à compléter et modèle d'annonce
  // partenaire à n'activer qu'après confirmation écrite du partenaire.
  const PRIZE_COPY = {
    fr: { jaya:'On prépare les futurs lots partenaires 🎁 Pour le moment, aucun concours n’est lancé et aucun lot n’est promis. Protège ton pseudo dès maintenant : le jour où un partenaire confirmera un lot par écrit, tes scores vérifiés seront prêts.',
      statusTitle:'État de la préparation', statusNone:'Aucun concours en cours. Aucun lot à gagner pour le moment.',
      statusReady:'Prêt côté joueur : pseudo protégé, scores vérifiés côté serveur, règlement type rédigé. Il ne manque qu’un partenaire confirmé par écrit.',
      identityTitle:'Ton pseudo protégé', identityText:'Ton code personnel lie ton pseudo à toi. Garde-le privé, ne le partage jamais publiquement. Il reste sur ton appareil ; le serveur ne conserve qu’une empreinte, jamais le code en clair.',
      yourCode:'Ton code personnel', show:'Afficher', hide:'Masquer', copy:'📋 Copier mon code', copied:'Code copié ✓ Garde-le en lieu sûr.',
      noName:'Choisis d’abord ton pseudo dans ton profil ci-dessous, puis reviens ici : ton code le protégera.',
      consentTitle:'Être contacté si un lot arrive (optionnel)',
      consentText:'Consentement séparé et explicite : cocher cette case ne t’inscrit à aucun concours. Ton adresse reste sur ton appareil tant qu’aucun concours n’est actif ; elle ne sera transmise qu’après une nouvelle confirmation de ta part, pour le concours concerné uniquement.',
      consentLabel:'Oui, je veux être prévenu si un concours avec lot partenaire est lancé.',
      emailLabel:'Ton adresse e-mail (gardée sur ton appareil pour le moment)',
      consentSave:'Enregistrer mon choix', consentSaved:'Choix enregistré sur ton appareil ✓ Rien n’a été envoyé.',
      consentOff:'Consentement retiré sur ton appareil ✓',
      emailBad:'Vérifie ton adresse e-mail, ou laisse le champ vide.',
      rulesTitle:'Règlement type (modèle, non actif)', rulesNote:'Modèle prêt à compléter le jour où un partenaire confirme un lot par écrit. Tant que les champs entre crochets ne sont pas remplis et publiés, aucun concours n’existe.',
      announceTitle:'Modèle d’annonce partenaire (inactif)', announceNote:'À n’utiliser qu’après confirmation écrite du partenaire, avec le règlement complété publié en même temps.',
      fairnessTitle:'Scores vérifiés', fairnessText:'Bornes de score par jeu, nombre de bonnes réponses cohérent, doublons refusés, envois trop rapides limités, pseudos modérés. Un score envoyé avec un autre code que celui du pseudo ne remplace pas le meilleur score du propriétaire.' },
    en: { jaya:'We are preparing future partner prizes 🎁 For now, no contest is running and no prize is promised. Protect your nickname now: when a partner confirms a prize in writing, your verified scores will be ready.',
      statusTitle:'Preparation status', statusNone:'No contest running. No prize to win for now.',
      statusReady:'Player side ready: protected nickname, server-verified scores, draft rules written. Only a partner confirmed in writing is missing.',
      identityTitle:'Your protected nickname', identityText:'Your personal code links your nickname to you. Keep it private, never share it publicly. It stays on your device; the server only keeps a fingerprint, never the plain code.',
      yourCode:'Your personal code', show:'Show', hide:'Hide', copy:'📋 Copy my code', copied:'Code copied ✓ Keep it safe.',
      noName:'Choose your nickname in your profile below first, then come back here: your code will protect it.',
      consentTitle:'Be contacted if a prize arrives (optional)',
      consentText:'Separate, explicit consent: ticking this box does not enter you into any contest. Your address stays on your device while no contest is active; it will only be sent after a fresh confirmation from you, for that contest only.',
      consentLabel:'Yes, tell me if a partner-prize contest is launched.',
      emailLabel:'Your email address (kept on your device for now)',
      consentSave:'Save my choice', consentSaved:'Choice saved on your device ✓ Nothing was sent.',
      consentOff:'Consent withdrawn on your device ✓',
      emailBad:'Check your email address, or leave the field empty.',
      rulesTitle:'Draft rules (template, not active)', rulesNote:'Template ready to complete the day a partner confirms a prize in writing. Until the bracketed fields are filled in and published, no contest exists.',
      announceTitle:'Partner announcement template (inactive)', announceNote:'Only use after written partner confirmation, with the completed rules published at the same time.',
      fairnessTitle:'Verified scores', fairnessText:'Score bounds per game, consistent correct-answer counts, duplicates refused, overly fast submissions limited, moderated nicknames. A score sent with a different code than the nickname owner’s does not replace the owner’s best score.' }
  };
  const pz = key => (PRIZE_COPY[lang] || PRIZE_COPY.en)[key] || key;
  const PRIZE_RULES_TEMPLATE = [
    'RÈGLEMENT TYPE — CONCOURS GAME ZONE TECHNORIZON (MODÈLE NON ACTIF)',
    '1. Organisateur : Technorizon.fr, contact@technorizon.fr. Partenaire du lot : [NOM DU PARTENAIRE, confirmé par écrit le DATE].',
    '2. Lot : [DESCRIPTION EXACTE DU LOT, valeur indicative si le partenaire la fournit]. Aucun lot n’est promis tant que ce règlement complété n’est pas publié.',
    '3. Période : du [DATE ET HEURE DE DÉBUT, Europe/Paris] au [DATE ET HEURE DE FIN, Europe/Paris].',
    '4. Participation gratuite, sans obligation d’achat. Jeu concerné : [JEU / DÉFI]. Score vérifié côté serveur, pseudo protégé par code personnel.',
    '5. Désignation du gagnant : [MEILLEUR SCORE VÉRIFIÉ / TIRAGE PARMI LES X PREMIERS], en cas d’égalité [RÈGLE D’ÉGALITÉ]. Scores incohérents, doublons et pseudos modérés écartés après vérification.',
    '6. Contact du gagnant : uniquement les joueurs ayant donné leur consentement explicite pour ce concours. Délai de réponse : [NOMBRE] jours, sinon [RÈGLE DE REMPLACEMENT].',
    '7. Remise du lot : [MODE DE REMISE CONVENU AVEC LE PARTENAIRE]. Le partenaire reste responsable de la fourniture du lot annoncé.',
    '8. Données personnelles : pseudo, score et, avec consentement, adresse de contact, utilisés uniquement pour ce concours, puis supprimés sous [DURÉE]. Droits : contact@technorizon.fr.',
    '9. Âge minimum : [À FIXER AVANT LANCEMENT]. Technorizon peut annuler ou reporter le concours en cas de problème technique ou de fraude manifeste, en l’annonçant sur cette page.',
    '10. Ce règlement complété doit être publié avant l’ouverture des participations. Le modèle seul ne crée aucun concours.'
  ].join('\n');
  const PRIZE_ANNOUNCE_TEMPLATE = [
    '🎁 [À N’ACTIVER QU’APRÈS CONFIRMATION ÉCRITE DU PARTENAIRE]',
    'La Game Zone Technorizon s’associe à [PARTENAIRE] !',
    'À gagner : [LOT EXACT]. Pour participer gratuitement : joue à [JEU / DÉFI] entre le [DÉBUT] et le [FIN], avec ton pseudo protégé.',
    'Règlement complet publié sur la page jeux avant l’ouverture. Aucune participation n’est ouverte tant que cette annonce complétée n’est pas publiée par Technorizon.fr.',
    'Technorizon.fr · La musique sans frontières'
  ].join('\n');
  function renderPrizes() {
    const stage = $('#lots-stage');
    if (!stage) return;
    const identity = player.identity || { code: '', consentContact: false, contactEmail: '' };
    const hasName = Boolean(player.name);
    const code = hasName ? ensurePlayerCode() : '';
    stage.innerHTML = `${jayaHost(pz('jaya'))}
      <div class="lots-grid">
        <section class="lots-card"><h3>🎁 ${escapeHtml(pz('statusTitle'))}</h3>
          <p><strong>${escapeHtml(pz('statusNone'))}</strong></p><p>${escapeHtml(pz('statusReady'))}</p></section>
        <section class="lots-card"><h3>🔐 ${escapeHtml(pz('identityTitle'))}</h3>
          <p>${escapeHtml(pz('identityText'))}</p>
          ${hasName ? `<p class="lots-code-label">${escapeHtml(pz('yourCode'))} · ${escapeHtml(player.name)}</p>
          <p class="lots-code" id="lots-code" aria-live="polite">TZ-••••-••••-••••</p>
          <div class="result-actions">
            <button class="secondary-action" id="lots-code-toggle" type="button">${escapeHtml(pz('show'))}</button>
            <button class="secondary-action" id="lots-code-copy" type="button">${escapeHtml(pz('copy'))}</button>
          </div>` : `<p>${escapeHtml(pz('noName'))}</p>`}
          <p class="share-game-status" id="lots-code-status" aria-live="polite"></p></section>
        <section class="lots-card"><h3>✉️ ${escapeHtml(pz('consentTitle'))}</h3>
          <p>${escapeHtml(pz('consentText'))}</p>
          <form id="lots-consent-form" class="lots-consent">
            <label class="lots-consent-check"><input type="checkbox" id="lots-consent" ${identity.consentContact ? 'checked' : ''}> <span>${escapeHtml(pz('consentLabel'))}</span></label>
            <label>${escapeHtml(pz('emailLabel'))}<input type="email" id="lots-email" autocomplete="email" maxlength="120" value="${escapeHtml(identity.contactEmail || '')}" placeholder="prenom@exemple.fr"></label>
            <button class="primary-action" type="submit">${escapeHtml(pz('consentSave'))}</button>
          </form>
          <p class="share-game-status" id="lots-consent-status" aria-live="polite"></p></section>
        <section class="lots-card"><h3>🛡️ ${escapeHtml(pz('fairnessTitle'))}</h3><p>${escapeHtml(pz('fairnessText'))}</p></section>
      </div>
      <details class="lots-details"><summary>📜 ${escapeHtml(pz('rulesTitle'))}</summary>
        <p>${escapeHtml(pz('rulesNote'))}</p><pre>${escapeHtml(PRIZE_RULES_TEMPLATE)}</pre></details>
      <details class="lots-details"><summary>📣 ${escapeHtml(pz('announceTitle'))}</summary>
        <p>${escapeHtml(pz('announceNote'))}</p><pre>${escapeHtml(PRIZE_ANNOUNCE_TEMPLATE)}</pre></details>`;
    let shown = false;
    $('#lots-code-toggle')?.addEventListener('click', event => {
      shown = !shown;
      const node = $('#lots-code');
      if (node) node.textContent = shown ? code : 'TZ-••••-••••-••••';
      event.currentTarget.textContent = shown ? pz('hide') : pz('show');
    });
    $('#lots-code-copy')?.addEventListener('click', async () => {
      const status = $('#lots-code-status');
      try { await navigator.clipboard.writeText(code); if (status) status.textContent = pz('copied'); }
      catch { if (status) status.textContent = code; }
    });
    $('#lots-consent-form')?.addEventListener('submit', event => {
      event.preventDefault();
      const consent = Boolean($('#lots-consent')?.checked);
      const email = String($('#lots-email')?.value || '').trim().slice(0, 120);
      const status = $('#lots-consent-status');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { if (status) status.textContent = pz('emailBad'); return; }
      player.identity = player.identity || { code: '', createdAt: '', consentContact: false, consentAt: '', contactEmail: '' };
      player.identity.consentContact = consent;
      player.identity.consentAt = consent ? new Date().toISOString() : '';
      player.identity.contactEmail = consent ? email : '';
      saveState();
      if (status) status.textContent = consent ? pz('consentSaved') : pz('consentOff');
    });
  }
  document.querySelectorAll('[data-home-game="lots"]').forEach(card =>
    card.addEventListener('click', () => { openGamePanel('lots'); renderPrizes(); }));
  document.querySelector('.game-tab[data-game="lots"]')?.addEventListener('click', renderPrizes);
  renderPrizes();


  applyLanguage();
  renderDailyIntro();
  flushPendingScores();
  $('#blind-start').addEventListener('click', () => startBlind(5));
  $('#blind-party').addEventListener('click', () => startBlind(25));
  $('#intox-start').addEventListener('click', startIntox);
  $('#quiz-start').addEventListener('click', startQuiz);
  renderProfile();
  loadOnlineRankings();
})();


// Game Zone sharing — isolated UI helper
(()=>{
  const button=document.getElementById('share-game-zone');
  const status=document.getElementById('share-game-status');
  if(!button)return;
  const shareUrl='https://www.technorizon.fr/jeux.html';
  const shareData={title:'Technorizon – Game Zone',text:'Blind Test, TechnoQuiz, Hit ou Intox… viens défier tes amis sur la Game Zone Technorizon !',url:shareUrl};
  button.addEventListener('click',function(){
    if(navigator.share){
      navigator.share(shareData).then(()=>{if(status)status.textContent='Partage effectué ✓'}).catch(err=>{if(err&&err.name!=='AbortError'&&status)status.textContent='Partage annulé — maintien appuyé pour copier le lien.'});
      return;
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(shareUrl).then(()=>{if(status)status.textContent='Lien de la Game Zone copié ✓'}).catch(()=>{window.prompt('Copie le lien de la Game Zone :',shareUrl)});return;}
    window.prompt('Copie le lien de la Game Zone :',shareUrl);
  });
})();

// ===== Chantier 10 (26/12/2026) — simplification Game Zone =====
// Une seule navigation visible : accueil 4 entrées, écrans Jeux et
// Duel & soirée, barre compacte dans les panneaux. Les anciens onglets
// restent en interne (masqués) pour les liens profonds et les fonctions
// des chantiers 1 à 8 : aucun score, aucun réglage perdu.
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const nav = $('#gz-nav');
  const NAV_OF = { blind: 'games', intox: 'games', quiz: 'games', daily: 'daily', duel: 'versus', party: 'versus', radio: 'radio', lots: '' };
  let view = 'home';

  function setView(next, scrollTarget) {
    view = next;
    document.body.dataset.gzView = next;
    const home = $('#gz-home'); if (home) home.hidden = next !== 'home';
    const games = $('#gz-games'); if (games) games.hidden = next !== 'games';
    const versus = $('#gz-versus'); if (versus) versus.hidden = next !== 'versus';
    if (nav) nav.hidden = next === 'home';
    if (scrollTarget) {
      const el = $(scrollTarget);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function markNav(key) {
    $$('#gz-nav [data-gz-entry]').forEach(btn => {
      const active = btn.dataset.gzEntry === key;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
  }
  function openPanel(game) {
    const tab = document.querySelector(`.game-tab[data-game="${game}"]`);
    if (tab) tab.click(); // déclenche les fonctions existantes + setView ci-dessous
    else setView('panel');
  }

  // Tout passage par un ancien onglet (cartes, liens profonds, duel reçu,
  // mini-lecteur, Jouer maintenant) affiche le panneau correspondant.
  $$('.game-tab').forEach(tab => tab.addEventListener('click', () => {
    setView('panel');
    markNav(NAV_OF[tab.dataset.game] || '');
  }));

  $$('[data-gz-entry]').forEach(btn => btn.addEventListener('click', () => {
    const entry = btn.dataset.gzEntry;
    if (entry === 'home') { setView('home', '#gz-home'); markNav('home'); }
    else if (entry === 'games') { setView('games', '#gz-games'); markNav('games'); }
    else if (entry === 'versus') { setView('versus', '#gz-versus'); markNav('versus'); }
    else if (entry === 'daily') openPanel('daily');
    else if (entry === 'radio') openPanel('radio');
  }));

  // Plus : profil et classements repliés, ouverts à la demande
  $$('[data-gz-open]').forEach(btn => btn.addEventListener('click', () => {
    const fold = document.getElementById(btn.dataset.gzOpen === 'profile' ? 'gz-profile-fold' : 'gz-ranking-fold');
    if (!fold) return;
    setView('more');
    markNav('');
    fold.open = true;
    fold.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // Résumés d'options en une ligne
  const activeText = sel => { const el = document.querySelector(sel); return el ? el.textContent.trim() : ''; };
  function blindSummary() {
    const parts = [activeText('[data-decade-game="blind"] .decade-btn.active'),
                   activeText('[data-blind-diff].active')];
    const qtype = document.querySelector('[data-blind-qtype].active');
    if (qtype && qtype.dataset.blindQtype !== 'title') parts.push(qtype.textContent.trim());
    const pack = document.querySelector('[data-blind-pack].active');
    if (pack && pack.dataset.blindPack !== 'all') parts.push(pack.textContent.trim());
    const node = $('#blind-options-summary');
    if (node) node.textContent = parts.filter(Boolean).join(' · ');
  }
  function editorialSummary(game) {
    const parts = [activeText(`[data-decade-game="${game}"] .decade-btn.active`),
                   activeText(`[data-ed-game="${game}"].active`)];
    const node = document.getElementById(game + '-options-summary');
    if (node) node.textContent = parts.filter(Boolean).join(' · ');
  }
  const refreshSummaries = () => { blindSummary(); editorialSummary('intox'); editorialSummary('quiz'); };
  ['blind-options', 'intox-options', 'quiz-options'].forEach(id => {
    const box = document.getElementById(id);
    if (box) box.addEventListener('click', () => setTimeout(refreshSummaries, 0));
  });
  refreshSummaries();

  // Bulle Jaya flottante du site : fermable, au-dessus du mini-lecteur,
  // elle ne recouvre plus les boutons des jeux.
  function enhanceJayaFab() {
    const fab = document.querySelector('.jaya-fab');
    if (!fab || fab.dataset.gzEnhanced) return Boolean(fab);
    fab.dataset.gzEnhanced = '1';
    let hidden = false;
    try { hidden = sessionStorage.getItem('technorizon-games-jaya-hidden') === '1'; } catch {}
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'gz-jaya-close';
    close.textContent = '×';
    close.setAttribute('aria-label', document.documentElement.lang.startsWith('fr') ? 'Fermer Jaya' : 'Close Jaya');
    const apply = () => {
      fab.style.display = hidden ? 'none' : '';
      close.style.display = hidden ? 'none' : '';
      const panel = document.querySelector('.jaya-panel');
      if (panel && hidden) panel.style.display = 'none';
    };
    close.addEventListener('click', () => {
      hidden = true;
      try { sessionStorage.setItem('technorizon-games-jaya-hidden', '1'); } catch {}
      apply();
    });
    document.body.appendChild(close);
    apply();
    return true;
  }
  if (!enhanceJayaFab() && window.MutationObserver) {
    const observer = new MutationObserver(() => { if (enhanceJayaFab()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
  }

  // Vue de départ : accueil simple, sauf lien profond ou duel reçu
  const params = new URLSearchParams(window.location.search);
  const wanted = (params.get('jeu') || params.get('game') || '').toLowerCase();
  const DEEP = { blind: 'blind', intox: 'intox', quiz: 'quiz', daily: 'daily', defi: 'daily', duel: 'duel', party: 'party', soiree: 'party', radio: 'radio', lots: 'lots' };
  if (DEEP[wanted]) openPanel(DEEP[wanted]);
  else if (/duel=/.test(window.location.hash || '')) { setView('panel'); markNav('versus'); }
  else { setView('home'); markNav('home'); }
})();
