# Origin Life

A funny, text-based life simulator for phones. One tap, one year. Plain HTML, CSS and JavaScript, with no accounts, ads or server. It works offline.

**Status:** All four steps are done: the core loop, saves, life systems, seven special careers, superpowers and 239 events (65 of them about powers).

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
| `career`, `standing`, `heat`, `value`, `rise`, `demote`, `endCareer` | Special careers: start one (`['musician', 'tuba pop']`), then change its standing, police attention, company value or rung |
| `training`, `secret`, `rep`, `path`, `expose`, `losePower` | Superpowers: change training, secret identity or reputation, pick a path (`'hero'`, `'villain'`, `'hidden'`), be found out, or lose the power |
| `hire`, `fired`, `promote`, `sentence`, `split`, `bankrupt`, `crash`, `escape` | Big changes. See `OL.effects` in `js/systems.js` |

A new data file also has to be listed in `index.html` and `sw.js`. The test tells you if you forget.

## Change jobs, homes, pets and prices

Jobs and courses are in `data/work.js`. Special careers are in `data/careers.js`, and what they can do is in `js/careers.js`. Powers, origins, other heroes and villains, and endings are in `data/powers.js`, with their rules in `js/powers.js`. Homes, cars, funds, pets, hobbies, trips, crimes and illnesses are in `data/lifestyle.js`. Adding an entry is enough for it to show up in the game.

## Test

```bash
node test/sim.js
```

```bash
node test/browser.js
```

The first checks every event and plays hundreds of random lives, plus their children's. It also tries to reach the top of every special career from birth. The second plays the real app at phone size and needs Playwright.

## Credits

The typeface is Gabarito, under the SIL Open Font License (`fonts/GABARITO-LICENSE.txt`).
