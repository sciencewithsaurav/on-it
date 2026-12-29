# On it

[![The On it office tower, with colleagues waiting in lit windows](preview.png)](https://sciencewithsaurav.github.io/on-it/)

**[Play it in your browser](https://sciencewithsaurav.github.io/on-it/)**

A fast browser game for newer product managers. You look after Pickle, an AI that answers customers for shops and banks, and six colleagues in an office tower need decisions, dates and answers from you. Keep your word, and their lights stay on.

## How it plays

- **Messages:** answer colleagues before they stop waiting. Each reply shows what works and why.
- **Promises:** some replies put a dated task on your desk. Finish it, or move the date before it is late.
- **Falling problems:** drag each one to the person who should own it.
- **Project work:** each week is one project. Monday is a requirements session, Tuesday grooming, Wednesday backlog readiness, Thursday documentation and Friday the demo.
- **Project page:** four things to settle early each week, such as who decides and who signs off. Blank lines come back as problems on Thursday and Friday.
- **A habit to take to work:** each week ends with one habit and a checklist you can copy.
- **What kind of PM are you?** Seven situations, two minutes and 11 types, from The Firefighter to The Ghost. The game then shows whether you really play that way. [Take the test](https://sciencewithsaurav.github.io/on-it/#type).
- **Decisions that follow you:** trust carries over from day to day. People remember what you did, and a strong reply repairs it. Project health shows how the week is heading.
- **Daily dilemma:** one question a weekday, the same for everyone, with no right answer. Answer it in a minute and see how other PMs voted.
- **Streak:** Monday to Friday. Weekends are off, and one missed day a week is free.
- **Team week:** share one link, play the same week, and see which habits the team misses most. No names, and no results until three people have played.
- **Habits card:** a picture of the habits you have tried at work.
- **Daily shift:** the same shift for everyone, with a score to beat.
- **Boss round:** write the message yourself and get it scored.

The website first asks for a name, or a sign-in if you have switched one on. After that, a first visit shows only the main game. Everything else opens after the first day, and shared links always work.

Everything you do trains one of 18 skills across communication, accountability, responsiveness, ownership and delivery.

## Run it

Open `index.html` in a browser. There is nothing to build or install. Progress is saved in the browser.

## Files

| File | What is in it |
|---|---|
| `index.html` | Page structure |
| `style.css` | How every screen looks |
| `content.js` | Situations, skills, announcements, career levels and day settings |
| `types.js` | The PM type test, the 11 types and how each one is drawn |
| `dilemmas.js` | The forty daily dilemmas |
| `habits.js` | The eight project habits and the situations that teach them |
| `situations.js` | 100 more situations, 30 more problems, and the project questions for weeks 5 to 12 |
| `projects.js` | The twelve weekly projects and their sessions |
| `config.js` | The address and public key of the online database |
| `database/setup.sql` | The database: votes, leaderboards, team weeks and anonymous counts |
| `game.js` | Game logic, characters and sound |
| `privacy.html` | What the game keeps about players, and how they delete it |
| `preview.png` | The picture that shows when the link is shared |

To change the wording or add situations, edit `content.js`, `situations.js`, `types.js`, `dilemmas.js` and `projects.js`.

## Votes, teams and counts

These use a small [Supabase](https://supabase.com) database. The website can only call the functions in `database/setup.sql`, which return totals, and the names and scores on the leaderboards, and never one person's answers. Each browser gets a random number so that one player gets one vote. Plays, returns and shares are counted as daily totals without names, and browsers that ask not to be tracked are not counted.

To run your own copy, create a Supabase project, run `database/setup.sql` in its SQL editor, and put the project's address and publishable key in `config.js`. With an empty address, the game runs without votes, leaderboards and teams.

The leaderboards for the daily shift and the boss of the week count each player's first try. Players appear under the name they chose, and can change it on the You tab or take their scores off again. Scores are worked out in the browser, so treat the boards as fun and not as proof.

## Names and signing in

Names go through the same checks in the browser and in the database: 2 to 24 characters, no links or code, and none of the words in the private table `onit.blocked`. That table starts empty, so add your own words to it.

Players can also sign in with LinkedIn, Google or Facebook, so that their name and leaderboard scores follow them to other devices. Each button appears by itself once that provider is switched on in Supabase, under Authentication. Set the site's address there as the Site URL and as a redirect URL. Every provider needs its own client ID and secret, which belong in Supabase and never in this code. Read `privacy.html` and change it to fit your own copy.

On GitHub Pages, the boss round is scored by a built-in checklist. Inside Claude, Claude scores it.
