# Kim-Hoot

**The quick-draw quiz about Kim Jong Un, his family, his country and his bombs.**

### [▶ Play](https://ggunning.github.io/Kim-Hoot/)

- **Create a game** and it shows up on everyone's home page. Friends can also join with the four-letter code or a link.
- **Ten questions a round.** The answers stay hidden until it says *Draw!* A right answer scores 500 to 1,000 points, and the faster you are, the more you get. Totals carry over from round to round.
- **Seven topics**, or a mix of them all: everyday life, Kim Jong Un, his father and grandfather, the geography of North Korea, the nuclear programme, the Korean War and martial arts. New to all this? **Easy Start** has simple questions for beginners.
- **Watch the crowd.** The pictures are made of people holding up cards. Now and then somebody slips up, and the guards come.
- **English or German.** Each player picks their own language, and everyone can still play in the same game.
- **Easy to read.** Made with dyslexia in mind: a plain typeface ([Lexend](https://www.lexend.com)), more space between letters, words and lines, soft colours and time to read each question.
- **Pictures too.** Photos, flags, maps and more turn up in every round, and the *Picture Round* has nothing else. The photos come from Wikimedia Commons, and [`data/photos.js`](data/photos.js) credits the people who took them. The drawings are made in code, in [`js/pictures.js`](js/pictures.js).
- **Special: Life in North Korea.** A longer illustrated read about school, food, family and free time, with its sources, and its own quiz.
- **Study first.** Each topic has a short read and flashcards.
- **Practise alone**, even without a connection.
- **Install it** like any other app: *Install the app* on Android and computers, or *Share → Add to Home Screen* on iPhone.

## How it works

There's no server to run or pay for. GitHub Pages hosts the app and all the questions. GitHub can't pass live messages between players, so two free public MQTT relays do that ([HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/) and [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker)), and the phone of whoever created the game keeps the clock and the score. If that phone disappears, the next player's takes over.

The relays are open to anyone and come with no guarantees. Names and answers pass through them and aren't kept, so it's best to play under a nickname. It also means that a determined cheat could cheat. To use other relays, change `RELAYS` in `js/net.js` and the list in the `Content-Security-Policy` line of `index.html`.

## Adding questions

They're all in [`data/questions.js`](data/questions.js). Put the right answer first, because the game shuffles them. The extra detail that follows each answer is in [`data/more.js`](data/more.js). The reading section is in [`data/study.js`](data/study.js). The German versions are next to them, in [`data/questions.de.js`](data/questions.de.js) and [`data/study.de.js`](data/study.de.js), and the words on the buttons are in [`js/i18n.js`](js/i18n.js). `npm test` tells you if a translation is missing.

```sh
npm start   # play at http://localhost:8090
npm test    # check the questions and the rules of the game
```

You need [Node.js](https://nodejs.org), and nothing else.
