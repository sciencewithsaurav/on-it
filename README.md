# On it

[![The On it office tower, with colleagues waiting in lit windows](preview.png)](https://onitgame.com/)

**[Play it in your browser](https://onitgame.com/)**

A fast browser game for newer product managers. You look after Pickle, an AI that answers customers for shops and banks, and six colleagues in an office tower need decisions, dates and answers from you. Keep your word, and their lights stay on.

## How it plays

- **Messages:** answer colleagues before they stop waiting. Each reply shows what works and why. Three dark windows end the day.
- **A new rule each week:** from week 2, such as neighbours who talk to each other, or colleagues who don't show how long they'll wait.
- **Second chances:** a message you got wrong comes back on a later day.
- **Promises:** some replies put a dated task on your desk. Finish it, or move the date before it is late.
- **Falling problems:** drag each one to the person who should own it.
- **Project work:** each week is one project. Monday is a requirements session, Tuesday grooming, Wednesday backlog readiness, Thursday documentation and Friday the demo.
- **Project page:** four things to settle early each week, such as who decides and who signs off. Blank lines come back as problems on Thursday and Friday.
- **A habit to take to work:** each week ends with one habit and a checklist you can copy.
- **What kind of PM are you?** Seven situations, two minutes and 11 types, from The Firefighter to The Ghost. The game then shows whether you really play that way. [Take the test](https://onitgame.com/#type).
- **Decisions that follow you:** trust carries over from day to day. People remember what you did, and a strong reply repairs it. Project health shows how the week is heading.
- **Daily dilemma:** one question a weekday, the same for everyone, with no right answer. Answer it in a minute and see how other PMs voted.
- **Streak:** Monday to Friday. Weekends are off, and one missed day a week is free.
- **Team week:** share one link, play the same week, and see which habits the team misses most. No names, and no results until three people have played.
- **Habits card:** a picture of the habits you have tried at work.
- **Daily shift:** the same shift for everyone, with a score to beat.
- **Boss round:** one hard message, built from the right lines in the right order. Then write your own and check it.

The website first asks for a name, and then starts the first call. Everything else opens after the first day, and shared links go straight to what they were sent for. A day you leave halfway waits for you.

Everything you do trains one of 18 skills across communication, accountability, responsiveness, ownership and delivery. The higher job titles also need a share of strong answers, so clicking through is not enough.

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
| `watch.js` | Notices when the game breaks or does not start |
| `fonts.js` | Loads the lettering without holding up the page |
| `privacy.html` | What the game keeps about players, and how they delete it |
| `preview.png` | The picture that shows when the link is shared |

To change the wording or add situations, edit `content.js`, `situations.js`, `types.js`, `dilemmas.js` and `projects.js`.

## Votes, teams and counts

These use a small [Supabase](https://supabase.com) database. The website can only call the functions in `database/setup.sql`, which return totals, and the names and scores on the leaderboards, and never one person's answers. Each browser gets a random number so that one player gets one vote, and a different one for the leaderboards, so that a name never sits next to votes, test results or team scores. Plays, returns and shares are counted as daily totals without names, together with the country, the kind of device and website, the time of day and how long people stay, and browsers that ask not to be tracked are not counted.

To run your own copy, create a Supabase project, run `database/setup.sql` in its SQL editor, and put the project's address and publishable key in `config.js`. With an empty address, the game runs without votes, leaderboards and teams.

The leaderboards for the daily shift and the boss of the week count each player's first try. Players appear under the name they chose, and can change it on the You tab or take their scores off again. Scores are worked out in the browser, so treat the boards as fun and not as proof.

## The Numbers page

`#numbers` at the end of the website's address opens a page with all totals, in four parts:

- **Staying:** visits, where new players stop on their first day, how many come back, time in the game, and whether they would play again.
- **Learning:** strong replies day by day, a player's third day against their first, second tries at a message that went wrong, and the hardest messages.
- **People:** countries, busiest hours, devices, and where people come from.
- **Health:** errors in the game's code, loading times and browsers. `watch.js` does the counting here, and shows a message if the game doesn't start.

Anyone with the address can see the page. The goals on it are a starting point: change them in `STEPS5` in `game.js`. The steps of the first day are in `WALK`, and `Net.step(i)` marks them in the code. Opening this page doesn't count as a visit. A visit counts from the first touch, click, scroll, key press or mouse move, because robots that scan websites load the page and do none of these. Browsers that say they are a robot are never counted.

After the first two days, and then after every fifth, players get one question they can answer with a tap. The questions are in `ASK`.

## Names

Names go through the same checks in the browser and in the database: 2 to 24 characters, no links or code, and none of the words in the private table `onit.blocked`. That table starts empty, so add your own words to it.

There are no accounts and no passwords. A name is stored only once its player has a score on a leaderboard. Read `privacy.html` and change it to fit your own copy.

The boss round scores which lines you chose and their order. Writing your own version has no score. Inside Claude, Claude can comment on it.
