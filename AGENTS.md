# AGENTS.md

Guidance for coding agents that work in this repository.

Spectrum is a music quiz. One screen that everybody can see, the "host screen", opens the host page and plays
songs from YouTube. It can be a laptop, a projector or a TV set, so do not call it "the TV". The players join
on their phones with a room code and use them as buzzers. The app is a static Angular site on GitHub Pages.
There is no backend: the host screen and the phones talk directly to each other through PeerJS (WebRTC).

- [STYLEGUIDE.md](STYLEGUIDE.md) contains binding rules. Read it before you write any code.
- [README.md](README.md) describes the rules of the game, the songbook format and the deployment. Update it
  when something changes for the people who play or host.
- [PROJECT.md](PROJECT.md) is the original brief. It is outdated in places. If it contradicts the README or
  the code, it loses.

## Commands

| Command                                                         | Purpose                                 |
| --------------------------------------------------------------- | --------------------------------------- |
| `npm start`                                                     | Development server on port 4200         |
| `npm run build`                                                 | Production build, includes type checks  |
| `npm test -- --watch=false`                                     | All unit tests (vitest), once           |
| `npx ng test --watch=false --include src/app/quiz/quiz.spec.ts` | One test file                           |
| `npx ng test --watch=false --filter "accepts only the first"`   | Tests whose name matches the expression |
| `npm run format`                                                | Format everything, including Markdown   |
| `npm run format:check`                                          | Check the formatting                    |

There is no linter. GitHub Actions runs `format:check`, the tests and the build. If they pass, every push to
`main` is published right away.

## Rules that no tool checks

These are the rules from the style guide that are easiest to miss:

- Every class, interface, type, field, method, function and top-level constant has a documentation comment
  for a reader without any context. In tests, only helper functions and types need one.
- Block comments always span several lines, never `/** Text. */`.
- `if` statements and loops always have braces.
- Classes are modelled on real things, such as `SongDeck`, `Room` or `Logbook`.
- A folder below `src/app` may only use folders to its left: `ui`, `songbook` → `quiz` → `room` → `host`,
  `player`. `host` and `player` never use each other. What both need goes into `room`, `quiz` or `ui`.
- New building blocks in `ui` are also added to the showcase (`/#/showcase`).
- Nobody should have to scroll on the host screen during a game. The text size in `styles.css` depends on the
  height of the window, so every step has to fit into a height of 42.5rem. Try it with the default songbook and long
  names.
- The rules are explained twice: in the README and, for players, in `home/manual` (`/#/how-to-play`). If a rule
  changes, update both. The same applies to the format of songbooks, which players find in
  `home/songbook-guide` (`/#/create-songbook`).
- The page `/#/privacy` (`home/privacy-page`) promises that names never leave the devices of the players, and it
  lists everything the browser stores and every outside service. If you store something new or contact another
  service, update the page.

## How it works

**The host screen owns the game.** `Quizmaster` (`host/quizmaster.ts`) connects `Quiz` (`quiz/quiz.ts`), which
knows the rules but no phones, with `Room` (`room/room.ts`), which knows the phones but no rules.

- **Host screen to phones:** whenever a signal changes, the quizmaster builds a complete `GameSnapshot` and
  sends it to every phone. Phones keep no game state of their own. `Handset` only displays the latest
  snapshot.
- **Phones to host screen:** phones send a `PlayerMessage`. `readPlayerMessage` checks it, because anybody
  with the room code could send anything. The quizmaster then decides whether this player may do that right
  now.

A new player action therefore touches: `room/player-message.ts` (type and check), `Quizmaster.handleMessage`,
an output of `Handset`, and `player-page.html`, which passes it on with `say`. If phones have to display
something new, extend `GameSnapshot` and `Quizmaster.snapshot`.

**The quiz is a state machine.** Its steps are explained at `QuizPhase`. Every method ignores calls that do not
fit the current step, because several people act at the same time. `Stage` follows the quiz and operates the
`Jukebox`. The buzzers open only after YouTube reports that the music really plays (`cueing` → `listening`).

**Categories are not written down anywhere.** `sortIntoCategories` (`songbook/category.ts`) makes them from the
songs: the year decides the decade, `genres` become the genres and `tags` the specials. Every category belongs to
one of these three `CategorySection`s. Names are unique across all of them, because phones choose a category by its
name. A song is usually part of several categories, so `Quiz` remembers the videos that have been played.

**Somebody can steal the answer.** `Quiz.possibleThieves` says who may do that right now. It is always empty if the
host has switched stealing off (`HouseRules.isStealingAllowed`). `Quiz.answers` contains up to two answers per song,
and the last one belongs to the player who is speaking. The first one counts first: if it is right, the second one
has `canScore: false`. Stealing has its own message, because a press of the orange buzzer that arrives too late must
never steal by accident.

**Players keep their seat.** The id of a player lives in the `sessionStorage` of their phone (`NameTag`). When
somebody returns, `PlayerCircle.welcome` finds the old seat with its team, turn and points, first by the name and
then by the id. The name counts more, because people may come back with another phone, which has another id.
`Player.id` is therefore a signal. While somebody is connected, the `doorkeeper` of the `Room` turns everybody else
with the same name away. Three lists are easy to
confuse: `presentPlayers` are connected, `undecidedPlayers` still have to choose a team, and only
`activePlayers` can buzz or get the turn.

**Two players have a special role.** `PlayerCircle.currentPlayer` has the turn and chooses the category.
`PlayerCircle.leader` is the game leader, who reveals the answer, judges it and moves the game on with the
`RemoteControl` on their phone. The leader sees the answer only when everybody does, because they play along.
The app cannot hear answers: `Quiz.judge` turns the `Verdict` of the leader into points on the `Scoreboard`.
Every quiz has its own scoreboard, but the leader stays the same in the next quiz.

**The host screen can be reloaded.** After every change, `Logbook` stores `GameNotes` in the `sessionStorage`.
`Quizmaster.openRoom` restores them and opens the same room with the same `RoomKey`. If you add state that has
to survive this, extend `takeNotes` and `restore` (or `resume`) of the class that owns it, and increase
`notesVersion` in `host/logbook.ts`.

## Pitfalls

- Never send the current song to the phones before the answer is revealed. Players could look it up in the
  data their phone receives.
- `public/songbooks/default.json` and `instrumentals.json` contain the same songs with the same genres and tags in
  the same order, sorted by year, only with other videos. If you change one, change the other too. Prefer the
  channels of the artists and their labels. Before you add a video, play it embedded on another website, because
  many videos may only be watched on YouTube itself or not in every country.
- The jukebox has to stay on the page during the whole game. Hide it instead of removing it.
- The app must work under any path. Use relative addresses and keep the hash routing (`/#/join`).
- The code is compiled for ES2022. Newer methods such as `toSorted` do not exist for TypeScript.
- Everything in `room/relay-servers.ts` is public as soon as it is published.
- PeerJS is a deliberate choice. If phones cannot connect, the network is usually the reason and a relay server
  helps, not another library. See "Add a relay server" in the README.
- Unit tests use `room/testing/fake-peer-network.ts` and fake timers, never the internet. If you try out the app
  in an automated browser, YouTube refuses songs that start later than about 60 seconds into the video. In a
  normal browser they work.
