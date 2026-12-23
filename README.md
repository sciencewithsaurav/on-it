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
- **Daily shift:** the same shift for everyone, with a score to beat.
- **Boss round:** write the message yourself and get it scored.

A first visit shows only the main game. The other days, the daily shift and the boss round open after the first day, and challenge links always work.

Everything you do trains one of 18 skills across communication, accountability, responsiveness, ownership and delivery.

## Run it

Open `index.html` in a browser. There is nothing to build or install. Progress is saved in the browser.

## Files

| File | What is in it |
|---|---|
| `index.html` | Page layout and styles |
| `content.js` | Situations, skills, announcements, career levels and day settings |
| `habits.js` | The eight project habits and the situations that teach them |
| `projects.js` | The four weekly projects and their sessions |
| `game.js` | Game logic, characters and sound |
| `preview.png` | The picture that shows when the link is shared |

To change the wording or add situations, edit `content.js` and `projects.js`.

On GitHub Pages, the boss round is scored by a built-in checklist. Inside Claude, Claude scores it.
