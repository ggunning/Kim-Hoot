// Every word of the app itself, in English and German. Each player picks
// their own language. A question travels with its id, so people using
// different languages can play in the same game.

import { fits } from './game.js';
import { TOPICS } from '../data/study.js';
import { STUDY_DE } from '../data/study.de.js';
import { QUESTIONS } from '../data/questions.js';
import { QUESTIONS_DE } from '../data/questions.de.js';

export const WORDS = {
  en: {
    title: 'Kim-Hoot: the quick-draw quiz about Kim Jong Un',
    lead: 'The quick-draw quiz about Kim Jong Un, his family, his country and his bombs.',
    language: 'Language',
    soundOn: 'Sound on', soundOff: 'Sound off', home: 'Home', back: 'Back', leave: 'Leave', close: 'Close',
    yourName: 'Your name', nameHolder: 'Nickname', nameHint: 'Other players can see it, so a nickname is best.',
    look: 'Change your picture', nameFirst: 'Type a name first, so the others know who you are.',
    create: 'Create a game', practise: 'Practise alone', openGames: 'Open games', gameCode: 'Game code',
    gotCode: 'Got a code?', join: 'Join', badCode: 'A game code is four letters, with no vowels.',
    studyFirst: 'Study first', studyWhy: 'Read up on a topic and the answers will come to you.',
    looking: 'Looking for games…', offline: 'You’re offline. You can still practise alone and study.',
    noGames: 'Nobody is hosting right now. Create a game and everyone will see it here.',
    gameOf: n => `${n}’s game`, players: n => `${n} player${n === 1 ? '' : 's'}`, playing: 'already playing',
    install: 'Install the app', installIphone: 'To install it on this phone, tap Share, then Add to Home Screen.',
    typeNameToJoin: c => `Type your name, then tap Join to enter game ${c}.`,
    study: 'Study', studyLead: 'One long read and seven short ones. Every question in the quiz is answered in them or in the flashcards underneath.',
    allTopics: 'All topics', flashcards: 'Flashcards', flashHint: 'Tap a question to see the answer.', shuffle: 'Shuffle the cards',
    readMore: 'Read more', practiseTopic: 'Practise this topic', nextTopic: n => `Next: ${n}`,
    removed: 'The host removed you from that game.', over: 'That game is over: the host left.',
    confirmLeave: 'Leave this game? You will lose your place.',
    game: c => `Game ${c}`, asking: 'Asking the host to let you in…',
    nobody: 'Nobody answered. Check the four letters, or the game may have finished.',
    noNet: 'Can’t reach the other players. Check your internet connection.',
    invite: 'Invite friends', copied: 'Link copied', inviteText: c => `Join my Kim-Hoot game with the code ${c}`,
    topic: 'Topic', start: 'Start the round', listed: 'Show this game to everyone under “Open games”', wait: 'While you wait',
    you: ' (you)', host: ' (host)', left: ' (left)', remove: 'Remove', removeWho: n => `Remove ${n}`, theHost: 'the host',
    waitStart: (n, topic) => `Waiting for ${n} to start. Topic: ${topic}.`,
    question: (n, of) => `Question ${n} of ${of}`, points: n => `${n} points`, ready: 'Get ready…', draw: 'Draw!',
    locked: sec => `Locked in after ${sec} seconds.`, waitMore: n => ` Waiting for ${n} more.`,
    gotIt: 'You got it', rightAnswer: 'Right answer', yourPick: 'Your pick', wrong: 'Wrong', slow: 'Too slow',
    seeResult: 'See the result', nextQuestion: 'Next question',
    sayQuestion: (n, q) => `Question ${n}. ${q}`, sayRight: n => `Right, ${n} points.`, sayNone: 'No points.', sayAnswer: a => `The answer is ${a}.`,
    nobodyScored: 'Nobody scored', tie: 'It’s a tie', youWin: 'You win!', wins: n => `${n} wins!`, outOf: (n, of) => `${n} out of ${of}`,
    newRecord: n => `A new record. Your best was ${n}.`, best: n => `Your best is ${n}.`, again: 'Play another round',
    waitRound: n => `Waiting for ${n} to start another round.`, youGot: (r, p) => `You got ${r} right and scored ${p} points. `,
    round: n => `Round ${n}`, allRounds: 'All rounds together', quiet: 'The host has gone quiet. Hold on…',
    photo: (by, licence) => `Photo: ${by}, ${licence}`,
    credits: 'Photo credits', creditsLead: 'The photos come from Wikimedia Commons. Thank you to everyone who shared them. Each one was cropped and made smaller. The other pictures were drawn for this game.', publicDomain: 'Public domain', original: 'Original',
    more: 'Good to know', special: 'Special', contents: 'Contents',
    mix: 'Everything', pics: 'Picture Round',
  },
  de: {
    title: 'Kim-Hoot: das schnelle Quiz über Kim Jong-un',
    lead: 'Das schnelle Quiz über Kim Jong-un, seine Familie, sein Land und seine Bomben.',
    language: 'Sprache',
    soundOn: 'Ton an', soundOff: 'Ton aus', home: 'Start', back: 'Zurück', leave: 'Verlassen', close: 'Schließen',
    yourName: 'Dein Name', nameHolder: 'Spitzname', nameHint: 'Andere können ihn sehen. Nimm am besten einen Spitznamen.',
    look: 'Bild ändern', nameFirst: 'Gib zuerst einen Namen ein, damit die anderen wissen, wer du bist.',
    create: 'Spiel erstellen', practise: 'Allein üben', openGames: 'Offene Spiele', gameCode: 'Spielcode',
    gotCode: 'Hast du einen Code?', join: 'Mitspielen', badCode: 'Ein Spielcode hat vier Buchstaben und keine Vokale.',
    studyFirst: 'Erst lernen', studyWhy: 'Lies dich in ein Thema ein, dann fallen dir die Antworten leichter.',
    looking: 'Spiele werden gesucht…', offline: 'Du bist offline. Allein üben und lernen geht trotzdem.',
    noGames: 'Gerade läuft kein offenes Spiel. Erstelle eins, dann sehen es alle hier.',
    gameOf: n => `Spiel von ${n}`, players: n => `${n} Spieler`, playing: 'läuft schon',
    install: 'App installieren', installIphone: 'Zum Installieren auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“.',
    typeNameToJoin: c => `Gib deinen Namen ein und tippe auf „Mitspielen“, um Spiel ${c} beizutreten.`,
    study: 'Lernen', studyLead: 'Ein langer Text und sieben kurze. Jede Frage im Quiz wird dort oder auf den Lernkarten darunter beantwortet.',
    allTopics: 'Alle Themen', flashcards: 'Lernkarten', flashHint: 'Tippe auf eine Frage, um die Antwort zu sehen.', shuffle: 'Karten mischen',
    readMore: 'Mehr lesen', practiseTopic: 'Dieses Thema üben', nextTopic: n => `Weiter: ${n}`,
    removed: 'Du wurdest aus dem Spiel entfernt.', over: 'Das Spiel ist vorbei, weil es geschlossen wurde.',
    confirmLeave: 'Spiel verlassen? Dein Platz geht verloren.',
    game: c => `Spiel ${c}`, asking: 'Du wirst gleich ins Spiel gelassen…',
    nobody: 'Keine Antwort. Prüfe die vier Buchstaben. Vielleicht ist das Spiel schon vorbei.',
    noNet: 'Die anderen sind nicht erreichbar. Prüfe deine Internetverbindung.',
    invite: 'Freunde einladen', copied: 'Link kopiert', inviteText: c => `Spiel mit bei Kim-Hoot! Der Code ist ${c}`,
    topic: 'Thema', start: 'Runde starten', listed: 'Dieses Spiel allen unter „Offene Spiele“ zeigen', wait: 'Während du wartest',
    you: ' (du)', host: ' (Spielleitung)', left: ' (weg)', remove: 'Entfernen', removeWho: n => `${n} entfernen`, theHost: 'die Spielleitung',
    waitStart: (n, topic) => `Warten auf ${n}. Thema: ${topic}.`,
    question: (n, of) => `Frage ${n} von ${of}`, points: n => `${n} Punkte`, ready: 'Mach dich bereit…', draw: 'Los!',
    locked: sec => `Nach ${sec} Sekunden geantwortet.`, waitMore: n => ` Es ${n === 1 ? 'fehlt' : 'fehlen'} noch ${n}.`,
    gotIt: 'Richtig!', rightAnswer: 'Richtige Antwort', yourPick: 'Deine Wahl', wrong: 'Falsch', slow: 'Zu langsam',
    seeResult: 'Zum Ergebnis', nextQuestion: 'Nächste Frage',
    sayQuestion: (n, q) => `Frage ${n}. ${q}`, sayRight: n => `Richtig, ${n} Punkte.`, sayNone: 'Keine Punkte.', sayAnswer: a => `Die Antwort ist: ${a}.`,
    nobodyScored: 'Niemand hat gepunktet', tie: 'Unentschieden', youWin: 'Du gewinnst!', wins: n => `${n} gewinnt!`, outOf: (n, of) => `${n} von ${of}`,
    newRecord: n => `Neuer Rekord! Dein alter war ${n}.`, best: n => `Dein Rekord ist ${n}.`, again: 'Noch eine Runde',
    waitRound: n => `Warten auf ${n} für die nächste Runde.`, youGot: (r, p) => `Du hattest ${r} richtig und ${p} Punkte. `,
    round: n => `Runde ${n}`, allRounds: 'Alle Runden zusammen', quiet: 'Die Spielleitung antwortet nicht. Einen Moment…',
    photo: (by, licence) => `Foto: ${by}, ${licence}`,
    credits: 'Fotonachweise', creditsLead: 'Die Fotos stammen von Wikimedia Commons. Danke an alle, die sie geteilt haben. Alle wurden zugeschnitten und verkleinert. Die anderen Bilder wurden für dieses Spiel gezeichnet.', publicDomain: 'Gemeinfrei', original: 'Original',
    more: 'Gut zu wissen', special: 'Spezial', contents: 'Inhalt',
    mix: 'Alles', pics: 'Bilderrunde',
  },
};
export const LANGUAGES = [['en', 'English'], ['de', 'Deutsch']];

let lang = 'en';
export const getLang = () => lang;
export function setLang(to) {
  lang = WORDS[to] ? to : 'en';
  if (globalThis.document) {
    document.documentElement.lang = lang === 'de' ? 'de' : 'en-GB';
    document.title = t('title');
  }
}

export function t(key, ...args) {
  const w = WORDS[lang][key];
  return typeof w === 'function' ? w(...args) : w;
}
const locale = () => (lang === 'de' ? 'de-DE' : 'en-GB');
export const num = n => n.toLocaleString(locale());
export const decimal = n => n.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// The study topics, in the player's language
export const topics = () => TOPICS.map(x => (lang === 'de' ? { ...x, ...STUDY_DE[x.id] } : x));

const inLang = q => {
  const de = lang === 'de' && QUESTIONS_DE[q.id];
  const more = q.more?.[lang === 'de' ? 1 : 0];
  return de ? { ...q, q: de[0], a: de[1], why: de[2], more } : { ...q, more };
};
export const bank = topic => QUESTIONS.filter(q => fits(q, topic)).map(inLang);

const byId = new Map(QUESTIONS.map(q => [q.id, q]));

// A question as the host sent it. The host says in which order its answers
// stand, so it can be shown in this player's language. If the host has a
// newer version of the question than we do, its own words are shown.
export function localise(sent) {
  const known = byId.get(sent.id);
  if (!known || !sent.order || sent.order.some((from, i) => known.a[from] !== sent.a[i])) return sent;
  const mine = inLang(known);
  return {
    ...sent, q: mine.q, a: sent.order.map(i => mine.a[i]), why: sent.why && mine.why, more: sent.why && mine.more,
    pic: known.pic, pics: known.pics && sent.order.map(i => known.pics[i]),
  };
}
