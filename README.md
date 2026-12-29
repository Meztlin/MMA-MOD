# Origin Life

A funny, text-based life simulator for phones. One tap, one year. Plain HTML, CSS and JavaScript, with no accounts, ads or server. It works offline.

**Status:** Step 1 of 4 is done: the core loop, saves and 85 starter events. Life systems, special careers and superpowers come next.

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
| `cast` | Needs a living person with this role, who becomes `{who}`: parent, sibling, friend, rival, crush, partner, spouse, ex, child |
| `when` | Extra condition, such as `l => l.flags.band` |
| `repeat` | Can happen again after this many years. Without it, once per life |
| `weight` | How likely it is compared to others. The default is 1 |
| `followUp` | `true` if it only happens through another event's `later` |

| Choice or outcome field | Meaning |
|---|---|
| `health`, `happiness`, `smarts`, `looks`, `fitness`, `karma`, `money` | Amount to add or take away |
| `cost` | Price of a choice. At least one choice must be free |
| `check` or `chance` | Odds from a stat, or a fixed percentage. Needs `win` and `lose` |
| `meet`, `becomes`, `bond` | Add a person, change their role, change how close you are |
| `flags`, `later`, `moment` | Remember something, schedule a follow-up, add a line to the life summary |
| `cause` | How you died, if this outcome takes the last of your health |

A new data file also has to be listed in `index.html` and `sw.js`. The test tells you if you forget.

## Test

```bash
node test/sim.js
```

```bash
node test/browser.js
```

The first checks every event and plays 1,000 random lives, plus their children's. The second plays the real app at phone size and needs Playwright.

## Credits

The typeface is Gabarito, under the SIL Open Font License (`fonts/GABARITO-LICENSE.txt`).
