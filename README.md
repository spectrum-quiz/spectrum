# Spectrum

Spectrum is a music quiz for parties and game nights. One screen plays the songs, your phones are the buzzers.
There is nothing to install and no account to create. The page **How to play**, which the start page links to,
explains the game to your guests.

See [PROJECT.md](PROJECT.md) for the original project brief and [STYLEGUIDE.md](STYLEGUIDE.md) for the
rules that all code in this repository follows. Coding agents find their instructions in
[AGENTS.md](AGENTS.md).

## How a game works

1. Open the app on a screen that everybody can see, such as a laptop, a projector or a TV set. This is the
   **host screen**. Select **Host a game**. Connect this device and all phones to the same Wi-Fi, because devices
   in different networks often [cannot reach each other](#add-a-relay-server).
2. The songbook **World hits** is already selected, so you can start right away. Select **Change** to play with
   the instrumentals of the same songs or with [your own songbook](#write-your-own-songbook). Then set the
   rules:
   - **Rounds:** how often somebody chooses a category before the game is over (up to 50).
   - **Songs per category:** how many songs are played in each round (up to 25).
   - **Time to answer:** 5 to 30 seconds.
   - **Players may steal answers:** whether others can answer instead if they think that an answer is wrong.
     Switch it off to play without stealing.
3. If you want to play in teams, select **Make teams** and type in a name for each of them. You can do this
   before or after the players have joined.
4. All players scan the QR code with their phones, or open the app and type in the room code. Everybody enters
   a name that nobody else in the room uses and, if there are teams, chooses one. Select **Mix randomly** on
   the host screen if you prefer random teams.
5. One player is the **game leader**. At first, this is whoever joined first. Select the name next to
   **Game leader** on the host screen to appoint somebody else. When everybody is ready, select **Start game**.
6. The first player chooses a category on their phone. The host screen plays a random song from it. If
   somebody cannot choose, for example because their battery is empty, select **Let the next player choose**
   on the host screen.
7. Whoever knows the song presses the buzzer. The music pauses and the player has to say the answer
   out loud before the time is up. After 3 seconds, the buzzers of the others turn red: whoever thinks that
   the answer is wrong can **steal** it and answers instead.
8. The host screen reveals the song, and the game leader decides on their phone what the player got right:

   | Right           | Points |
   | --------------- | ------ |
   | Artist and song | 2      |
   | Only one        | 1      |
   | Nothing         | 0      |

9. The game leader starts the next song. Either it comes from the same category, or the next player chooses a
   category.

Only one player can steal per song, and nobody can steal from their own team. The thief gets the full time to
answer. The first answer still counts first: the game leader decides about it before the stolen one, and the
thief only gets points if it was not completely right. A wrong answer never costs any points, not even a
stolen one.

The host screen shows the points of all players during the whole game, the best player first. In a team game,
it also shows the points of the teams, which are the points of all members taken together. Whoever has the
most points in the end wins. Every game starts at zero.

The game leader plays along like everybody else and only has a few additional buttons on their phone. A
decision about points can be changed until the next song starts. If nobody knows a song, the game leader
selects **Nobody knows? Reveal it**. While the phone of the game leader cannot be reached, the player who
joined first stands in for them. The answer can also be revealed and the next song started on the host screen,
but only the game leader can give points.

In a team game, the teams take turns in choosing a category, and so do the members of each team. Everybody
may press the buzzer at any time. Players can switch to another team until the game starts.

People who arrive late can still join: select the room code in the top right corner of the host screen to show
the QR code. If there are teams, they choose one first.

Whoever loses the connection or closes the page can come back at any time and keeps their points, team and
turn. The app recognises players by their name, so this even works with another phone: just enter the same name
again.

Every category can be chosen once. When all of them have been played, they can all be chosen again.

No song is played twice in a game, even if it belongs to several categories. The game ends earlier if there
are no songs left.

To stop early, select **End game** at the top of the host screen. Everybody then returns to the lobby.

## The songbooks that come with the app

- **World hits** is the default songbook. It contains 1000 songs that almost everybody knows, from the sixties
  until today. The players choose between five decades, eight genres such as "Rock & Metal" or "Latin & Reggae",
  and eight specials such as "Movies & TV" or "One-Hit Wonders". Every one of them has at least 50 songs, so
  nobody runs out of songs after a few rounds. The songbook uses the official videos of the artists. If a video
  has a long opening scene or stops the music for its story, it uses the official audio instead.
- **World hits: instrumentals** contains the same songs without the vocals, which makes them much harder to
  recognise. It uses official instrumentals if there are any, and otherwise the most popular ones from other
  people.

YouTube blocks some videos in some countries, and videos can disappear at any time. The app skips them during
the game. To replace one, change its link in the files in
[`public/songbooks`](public/songbooks). Both files have to contain the same songs with the same genres and tags in
the same order, sorted by the year in which they came out. A test checks this.

## Write your own songbook

A songbook is a JSON file, which is a plain text file with a fixed structure. The easiest way to start is
to select **Change** and then **Download the default songbook as a template** in the lobby, and to change the
downloaded file. The page **Songbooks** in the app explains all of this step by step for people who have never
seen a JSON file, with a shorter example to download.

```json
{
  "title": "Birthday party",
  "songs": [
    {
      "title": "Take On Me",
      "artist": "a-ha",
      "youtubeUrl": "https://www.youtube.com/watch?v=djV11Xbc914",
      "startAt": "0:03",
      "year": 1985,
      "album": "Hunting High and Low",
      "genres": ["Pop"],
      "tags": ["Party Anthems"]
    }
  ]
}
```

| Entry                | Required | Meaning                                                                        |
| -------------------- | -------- | ------------------------------------------------------------------------------ |
| `title`              | yes      | Name of the game.                                                              |
| `songs`              | yes      | List of songs. At least one.                                                   |
| `songs[].title`      | yes      | Name of the song.                                                              |
| `songs[].artist`     | yes      | Person or band that performs the song.                                         |
| `songs[].youtubeUrl` | yes      | Link to the video. All common kinds of YouTube links work.                     |
| `songs[].genres`     | yes\*    | List of genres the song belongs to, for example `["Pop", "Disco"]`.            |
| `songs[].tags`       | yes\*    | List of other categories the song belongs to, for example `["Love Songs"]`.    |
| `songs[].year`       | no       | Year the song came out. It decides the decade and is shown with the answer.    |
| `songs[].album`      | no       | Album the song belongs to. It is shown together with the answer.               |
| `songs[].startAt`    | no       | Where in the video the song starts, for example `"1:05"` to skip a long intro. |

\* Every song needs at least one genre or one tag. You do not have to use both.

The players can choose from up to three groups of categories:

- **Decades** are made from the years of the songs. They start with the 80s. Songs without a year and older songs
  only appear in the other groups.
- **Genres** are made from `genres`, the largest one first.
- **Specials** are made from `tags`, the largest one first.

A song with several genres or tags is part of several categories. Write a genre or tag in the same way for all
songs that belong together.

Write `startAt` the way YouTube shows it: minutes and seconds, or `"1:02:30"` with hours. Without it, the
video plays from the beginning. If you prefer plain seconds, use `"startAtSeconds": 65` instead.

If the file contains mistakes, the app lists all of them together with the place where they are.

Some videos may only be watched on YouTube itself. The app skips them during the game and plays another song
from the same category instead.

## Put it on GitHub Pages

1. Push this repository to GitHub. The branch must be called `main`.
2. Open **Settings → Pages** in the repository and select **GitHub Actions** as the source.
3. Every push to `main` now checks and publishes the app. The first time, you may have to start the
   workflow **Check and deploy** again by hand under **Actions**, if it ran before step 2.

The app works under any address, so nothing has to be configured if you rename the repository.

## Add a relay server

A relay server passes messages on if the host screen and a phone cannot reach each other directly. Without
one, players in such networks see the message "This phone cannot connect to the host screen". You need an
account with a provider, for example [Metered](https://www.metered.ca/stun-turn), which has a free plan.

1. Create an account and let the provider generate a TURN credential. Choose one that does not expire.
2. Copy the list of servers, which is often called "ICE servers", into
   [`src/app/room/relay-servers.ts`](src/app/room/relay-servers.ts).
3. Push the change to `main`.

Everybody who opens the app can read this user name and password and could use up your free allowance.
Do not store payment details with the provider, and create a new credential if that ever happens.

## Privacy

The app stores no personal data on a server, because there is none. Names, teams and points only exist on the
host screen and on the phones. The page **Privacy** in the app explains this to your guests. It also lists the
outside services that take part (GitHub, PeerJS, Google and YouTube) and what they can see. It is a simple
explanation, not a legal document.

## Good to know

- The host screen runs the whole game. Its page may be reloaded at any time: the room code, players, teams,
  points and songs stay the same, and all phones return on their own. Then select **Continue the game** on the
  host screen. If this happens while the players are guessing, the song starts again.
- If the host screen is a phone or a tablet, keep it unlocked and the page open. While it is locked or shows
  another app, the page stands still: nobody can join, and the players lose their connection until the host
  comes back. The app keeps the screen switched on if the browser allows it. A laptop is the better choice.
- Closing the browser tab on the host screen ends the game for good. A new tab always gets a new room.
- Phones may lose their connection or be reloaded at any time. They get their place in the game back. During
  the game, the host screen and the phones show how many players are online. It takes a few seconds until a
  lost phone is noticed.
- The host screen and the phones talk to each other directly. The free PeerJS service only helps them to find
  each other. This works best if all devices are in the same Wi-Fi. There often is no direct way if a phone
  uses mobile data, if the host screen is online through the hotspot of a phone, or in the Wi-Fi of a company
  or hotel. [Add a relay server](#add-a-relay-server) if you want to play there.
- Some browsers block direct connections completely, for example because of an extension or the settings of a
  company computer. The app then shows a warning. Use another browser on this device.
- The app hides the video while the players are guessing. YouTube's terms of service do not allow covering
  its player, so think about this before you use the app for anything beyond a private game night.

## Local development

Use a Node.js version supported by the `engines.node` entry in `package.json`.

```sh
npm ci
npm start
```

Open <http://localhost:4200>. Angular reloads the app when source files change. In Windows PowerShell,
use `npm.cmd` if the execution policy blocks `npm.ps1`.

To join with a real phone during development, run `npm start -- --host 0.0.0.0` and open the app on the
computer with its network address (for example `http://192.168.0.10:4200`) instead of `localhost`. The
phone must be in the same network.

| Command                | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| `npm run build`        | Create a production build in `dist/spectrum/browser`. |
| `npm test`             | Run the Angular unit tests.                           |
| `npm run format`       | Format project files and sort Tailwind classes.       |
| `npm run format:check` | Check formatting without modifying files.             |

Open `spectrum/` as a workspace folder in VS Code to use format on save and the recommended extensions.

## Where to find what

| Folder             | Content                                                                                |
| ------------------ | -------------------------------------------------------------------------------------- |
| `src/app/songbook` | Songs, categories and the reader that checks songbook files.                           |
| `src/app/quiz`     | The rules of the game: decks of songs, players, teams, turns and points.               |
| `src/app/room`     | The connection between the host screen and the phones.                                 |
| `src/app/host`     | Everything the host screen shows, including the jukebox that plays the YouTube videos. |
| `src/app/player`   | Everything the phones show.                                                            |
| `src/app/ui`       | Reusable building blocks that know nothing about the game, such as buttons.            |
| `src/app/showcase` | A page that shows these building blocks. Open it under `/#/showcase`.                  |
| `public/songbooks` | The songbooks that come with the app.                                                  |

The quiz runs only on the host screen. Whenever something changes, the host screen sends a snapshot of the
game to all phones. The phones display it and send back what their players do. The `Quizmaster` connects both
sides.

The host screen also writes the state of the game into its `Logbook`, which the browser keeps until the tab is
closed. If you change what is written there, increase the `notesVersion` in
[`src/app/host/logbook.ts`](src/app/host/logbook.ts). The app then ignores notes of older versions.
