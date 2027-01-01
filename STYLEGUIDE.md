# Coding style guide

These rules apply to all code in this repository. Their goal is that somebody who sees the project for the
first time can open any file and understand it.

## Formatting

Prettier decides how the code is formatted. Run `npm run format` before you commit, or let your editor do it
when you save. If this guide and Prettier ever disagree, Prettier wins.

Prettier does not take care of the following two rules, so please pay attention to them yourself.

**Always use braces** for `if` statements and loops, even if they contain only one short line.

```ts
// Good
if (!song) {
  return;
}

// Bad
if (!song) return;
```

**Always spread block comments over several lines**, even if the text is short.

```ts
/**
 * Name of the song.
 */
readonly title: string;
```

## Classes describe real things

Before you write a class, imagine it as an object or a person in the real world. Then ask two questions:

- **What does it have?** These are its fields.
- **What can it do, or what can be done with it?** These are its methods.

If a member would surprise somebody who knows the real thing, it belongs somewhere else.

| Class           | Real-world idea                   | It can                          | It does not                       |
| --------------- | --------------------------------- | ------------------------------- | --------------------------------- |
| `SongDeck`      | A shuffled deck of cards          | draw the top card               | know whose turn it is             |
| `SongbookShelf` | A shelf with ready-made songbooks | hand over a songbook            | know which one is being played    |
| `PlayerCircle`  | Players sitting in a circle       | welcome a player, pass the turn | know anything about songs         |
| `Scoreboard`    | A board on the wall with points   | add points, rank the players    | decide who deserves points        |
| `TeamSheet`     | A list on the wall with all teams | add, remove and mix teams       | know whose turn it is             |
| `Countdown`     | A kitchen timer                   | start, stop, ring               | know why somebody needs a timer   |
| `Jukebox`       | A music box                       | insert a song, play, pause      | decide when the music has to stop |
| `Room`          | A room that opens with a code     | let people in, announce things  | know the rules of the game        |
| `Quizmaster`    | The person who runs the evening   | listen, start and end a quiz    | draw anything on the screen       |
| `Logbook`       | The quizmaster's notebook         | open, write an entry            | understand what the notes mean    |

Further rules for classes:

- One class has one job. If you need the word "and" to describe it, consider splitting it.
- Use an `interface` for things that only carry information, such as `Song`. Use a class for things that act.
- Hide everything that others do not need: `private` for the class itself, `protected` for its template.
- Let others read a value without being able to change it. Keep the changeable signal `private` and offer a
  read-only version of it.

## Names

- Write names out: `answeringPlayer`, not `ansPl`.
- Methods start with a verb: `draw`, `passTurn`, `chooseCategory`.
- Values that are either true or false read like a statement: `isConnected`, `hasTurn`.
- Outputs of components are named after what happened: `pressed`, `fileChosen`.
- Give numbers a name that explains them: `answerSeconds`, not `10`.

## Documentation comments

Every class, interface, type, field, method, function and top-level constant has a documentation comment.
Automated tests are the exception: only their helper functions and types need one.

Write for a reader who has never heard of this project, does not know its history and cannot ask you.

- Say in plain words what the thing is or does. Start with the most important sentence.
- Explain **why** something is needed if this is not obvious.
- Do not just repeat the name. "The countdown." does not help anybody.
- Explain technical terms when they cannot be avoided, or use a comparison.
- Describe every parameter with `@param` and every result with `@returns`. Mention special results such as
  `null`.
- Give an example whenever a value has a special format.

```ts
/**
 * Takes the top card off the deck.
 *
 * @returns The drawn song, or `null` if the deck is already empty.
 */
draw(): Song | null {
```

Inside of methods, use comments only to explain why something is done in an unexpected way. If a comment
would explain _what_ the code does, find better names instead.

## Structure of the project

Each folder below `src/app` covers one topic. A folder may only use folders to its left:

`ui`, `songbook` → `quiz` → `room` → `host`, `player`

- `songbook`, `quiz` and `room` contain the logic. They can be tested without a screen. Components that show
  parts of the quiz on both the host screen and the phones live in `quiz` as well.
- `ui` contains building blocks that know nothing about the game. They receive everything through inputs and
  report everything through outputs. Their tags start with `sp-`.
- `home` contains the start page and the pages that explain the game, songbooks and the handling of data. It may
  use everything except `host` and `player`.
- `host` and `player` contain the screens. They must not use each other. Their tags start with `app-`.
- One file contains one class. Small types that only make sense together with it may stay in the same file.
- As soon as something is needed in a second place, turn it into a reusable building block. Add new ones to
  the showcase, so that others can find them.

## Angular

- Use signals for everything that changes over time. Calculate values with `computed` instead of storing them
  twice. Use `effect` only to operate something outside of Angular, such as the jukebox.
- Keep templates simple. Move calculations into the class.
- Style with Tailwind classes. Use the colors defined in `src/styles.css`, never your own.
- Every screen must work with a keyboard and a screen reader. Use real buttons, links and headings.

## Tests

- Test what somebody would notice, not how it works inside.
- The name of a test is a sentence about the behavior: "accepts only the first buzz".
- Tests never use the internet. Use the fake network in `src/app/room/testing` and fake timers.

## Commits

- Write the first line as an instruction: "Add songbook reader", not "Added" or "Adds".
- Keep different topics in different commits.
