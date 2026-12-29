# Origin Life

A funny life simulator for phones. One tap, one year. Plain HTML, CSS and JavaScript, with no accounts, ads or server. It works offline.

It has 305 events, ten minigames, seven special careers, eight superpowers, 22 life dreams, 13 personality traits and 38 trophies.

- **Traits:** what you do again and again becomes who you are, and changes your odds.
- **Memory:** people remember what you did. Old choices come back as events.
- **Sport:** matches are played moment by moment. Every power has its own move in every sport. Referees get suspicious, and the Open League allows powers.
- **The dark side:** adults can murder adults, in cartoon fashion, and the police keep count. Villains also get schemes, henchmen, a lair, a doomsday machine and a world to take over. Heroes get missions.
- **Time travel:** undo any choice, even your own death, go back to earlier ages as often as you like, stop the clock, get younger and save the dead. The reach grows with the power's level, up to any age.
- **Minigames:** your stats make them easier or harder, and a power can help. "Let fate decide" skips one, and they can be switched off.
- **Cutscenes:** big moments play as short drawn scenes. A tap moves on, Skip ends it, and they can be switched off. Phones set to reduce motion get still pictures.

## Play

Open `index.html`. To install it on a phone or play offline, it has to be served from a web address, such as GitHub Pages.

## Add an event

Add a block to a file in `data/events/`:

```js
{ id: 'kid-kite', age: [6, 11], text: 'Your kite is stuck on the church roof.', choices: [
  { pick: 'Climb up', check: 'fitness',
    win: { text: 'You get it back. The vicar applauds.', fitness: 4, happiness: 5 },
    lose: { text: 'Now you are stuck too.', health: -5 } },
  { pick: 'Buy a new one', cost: 10, text: 'It is a better kite, but it is not the same.', happiness: 1 },
  { pick: 'Leave it there', text: 'It becomes a landmark.', karma: 1, later: { id: 'kite-returns', years: [10, 20] } },
] },
```

| Event field | Meaning |
|---|---|
| `age` | Youngest and oldest age it can happen |
| `cast` | Needs a living person with this role, who becomes `{who}`: parent, sibling, friend, rival, crush, partner, spouse, ex, child, ally, nemesis |
| `castWhen` | Extra condition on that person, such as `p => p.age >= 18` |
| `when` | Extra condition, such as `l => l.flags.band` |
| `repeat` | Can happen again after this many years. Without it, once per life |
| `weight` | How likely it is compared to others. The default is 1 |
| `followUp` | `true` if it only happens through another event's `later` |
| `pool` | `interview`, `date` or `court`: used when the player starts one of those. Also set `followUp` |
| `where` | `'prison'` if it only happens there |

| Choice or outcome field | Meaning |
|---|---|
| `health`, `happiness`, `smarts`, `looks`, `fitness`, `karma`, `money` | Amount to add or take away |
| `cost` | Price of a choice. At least one choice must be free |
| `check` or `chance` | Odds from a stat (or `'power'`: level and weakness), or a fixed percentage. Needs `win` and `lose` |
| `meet`, `becomes`, `bond` | Add a person, change their role, change how close you are |
| `flags`, `later`, `moment` | Remember something, schedule a follow-up, add a line to the life summary |
| `cause` | How you died, if this outcome takes the last of your health |
| `grades`, `performance`, `skill`, `parole` | Change school grade, job performance, a hobby (`['music', 5]`) or years left in prison |
| `career`, `standing`, `value`, `rise`, `demote`, `endCareer` | Special careers: start one (`['musician', 'tuba pop']`), then change its standing, company value or rung |
| `heat`, `arrest`, `kills`, `men`, `lands`, `lair`, `machine` | The dark side: change police attention, be arrested for something, add to the lives taken, or change the villain's empire |
| `again`, `younger`, `save`, `forget`, `charm` | Do the year's actions again, make the body younger, bring somebody back, clear all police attention, be liked by everybody |
| `play` | On a choice with `win` and `lose`: the minigame that decides it, such as `'quiz'`. See `OL.gameInfo` in `data/depth.js` |
| `training`, `secret`, `rep`, `path`, `expose`, `losePower` | Superpowers: change training, secret identity or reputation, pick a path (`'hero'`, `'villain'`, `'hidden'`), be found out, or lose the power |
| `hire`, `fired`, `promote`, `sentence`, `split`, `bankrupt`, `crash`, `escape` | Big changes. See `OL.effects` in `js/systems.js` |

A new data file also has to be listed in `index.html` and `sw.js`. The test tells you if you forget.

## Change jobs, homes, pets and prices

Jobs and courses are in `data/work.js`. Special careers are in `data/careers.js`, and what they can do is in `js/careers.js`. Powers, origins, other heroes and villains, and endings are in `data/powers.js`, with their rules in `js/powers.js`. Murder, police, schemes, missions, the empire and signature moves are in `data/villain.js`, with their rules in `js/villain.js`. Time travel is in `js/time.js`. Homes, cars, funds, pets, hobbies, trips, crimes and illnesses are in `data/lifestyle.js`. Sports, their moments and power moves are in `data/sports.js`. Traits, dreams, trophies and which minigame each action uses are in `data/depth.js`. Extra lines for actions you repeat are in `data/lines.js`. Adding an entry is enough for it to show up in the game.

Faces and places are drawn in `js/art.js`, minigames are in `js/games.js` and sounds are in `js/sound.js`. Cutscenes come in three parts: `js/cues.js` decides when one plays, `js/cutscenes.js` draws and plays it, and the words are in `data/scenes.js`. A new way to murder, scheme, mission or trip needs a line there too, and the test tells you if you forget. None of them use image or audio files.

## Test

```bash
node test/sim.js
```

```bash
node test/games.js
```

```bash
node test/browser.js
```

The first checks every event and plays hundreds of random lives, plus their children's. It also tries to reach the top of every special career from birth, to take over the world and to undo everything. The second plays every minigame with a clumsy robot, to check that it can be won and lost. The third plays the real app at phone size, taps through every cutscene, and needs Playwright.

## Credits

The typefaces are Gabarito and Bangers, under the SIL Open Font License (see `fonts/`).
