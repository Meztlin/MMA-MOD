# Saints vs. College

A phone football game: the New Orleans Saints against college teams. Unofficial fan project, made-up players, no team logos.

**Play:** https://meztlin.github.io/MMA-MOD/ (hold your phone sideways)

## Stages
- [x] a. One running play with movement and tackling
- [x] b. Passing and defense
- [x] c. Full game with rules, clock and kicking
- [ ] d. All teams and Quick Game
- [ ] e. Saints Season and saving
- [ ] f. Art, sound, install and offline play

## Working on it
- `npm install`, then `npm run dev`. Desktop keys: WASD or arrows, Shift sprint, J juke, K spin, L stiff-arm, Space snap, 1-5 throw (hold for a bullet). On defense: J tackle, K dive, L switch, U swat, I pick.
- `npm test` runs the automated tests.
- `npm run build` writes the site to `docs/`, which GitHub Pages serves. Commit it to publish.
- Player, stadium and title art in `src/art/` was made with Higgsfield. `src/art.ts` recolors one player sheet for every team, so new teams need no new art.
- Rules are in `src/sim/game.ts`, kicking in `src/sim/kick.ts`.
- Plays live in `src/sim/playbook.ts`; computer players are in `src/sim/ai.ts` and computer play calling and difficulty in `src/sim/coach.ts`.
- Teams live in `src/data/teams.ts`. Game logic is in `src/sim/` (no drawing code); drawing is in `src/render.ts`.
