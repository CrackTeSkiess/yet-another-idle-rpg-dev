# Yet Another Idle RPG: unofficial AI-made fork

> [!WARNING]
> **This is not the official game, and it was written by an AI.**
>
> *Yet Another Idle RPG* is made by **Miktaew**. This repository is an unofficial fork of the game's dev repository.
> Everything added on top of it (code, content, texts, balance, documentation and this README) was written by an AI coding
> agent, Claude Code. The fork's owner chose what to build and merged the work.
>
> Miktaew did not write, review or endorse any of it. None of it is part of the real game.
>
> **If you are looking for the game, play the original:**
>
> - Official release: https://miktaew.github.io/yet-another-idle-rpg/ (repository: https://github.com/miktaew/yet-another-idle-rpg)
> - Dev release: https://miktaew.github.io/yet-another-idle-rpg-dev/ (repository: https://github.com/miktaew/yet-another-idle-rpg-dev)

## Credits

The game is Miktaew's work, with help from the contributors of the original repositories. That includes its engine, design,
world, writing and everything released up to the point where this fork starts. It is published under the MIT license
(`LICENSE`, copyright Miktaew), which still applies to all of this repository.

This fork starts from the original dev repository at commit `7d5877b` (8 December 2026). Every commit after that one whose
author is "Claude" was written by the AI.

## What this fork is

It is an experiment: how far can an AI agent take an existing hand-made game when it is asked to extend it for thousands of
hours of play? On top of the original's v0.6, the fork adds:

- regression through lives: death or a turn of the hourglass starts the hero over, keeping souls, memories and skills;
- monster classes F to S, each with three sub-tiers;
- a bestiary of about 250 creatures;
- magic in four schools;
- gems, and materials and crafting up to the seventh tier;
- the Adventurers' guild, with ranks and contracts;
- fourteen new regions, exploration, ships and caravans, and a dungeon of a hundred floors;
- hired workers who gather while the hero does something else.

`changelog.html` lists it all, and `docs/` holds the plans the work followed.

Things to know before you play it:

- **Expect bugs and balance problems.** The balance comes from numerical models and automated browser tests, not from long
  human play-testing. Use the "export" button often.
- **The AI wrote every word of the new content.** The new places, creatures and characters are original, but nobody has
  played through them at length.
- **Saves are separate from the original game.** Browsers keep saves per site, so this fork's site never sees your saves on
  Miktaew's sites. A save from the official v0.5.5 loads here, but **don't expect a save from this fork to work in the
  original game**: there is no way back.
- **Report this fork's bugs here, never to Miktaew.** The original repositories know nothing about this code.

This fork's site: https://crackteskiess.github.io/yet-another-idle-rpg-dev/

## Running it locally

The game is plain JavaScript modules, so it needs an HTTP server (opening `index.html` from the disk won't work):

```bash
python3 -m http.server 8000      # or: npx live-server
# then open http://localhost:8000/
```

`master` loads `src/main.js` directly, so a change shows up after a reload. The published site (the `gh-pages` branch) loads
the bundle, `dist/bundle.js`, built with `npm i --no-save esbuild && node build.js`.

## Working on the code

- `CLAUDE.md` describes the architecture, the conventions, the validation steps and how to publish. The AI wrote it for
  itself, but people can read it too.
- `Verify_Game_Objects()` in the browser console checks the content (references, ids, stats, texts). It is the original
  game's checker, extended here, and it needs a hero, so click Play first.
- Setting `enable_dev_mode: true` in `src/config.js` adds debugging helpers to the console. Keep it `false` in commits.
- There is no test suite in the repository. Changes were checked with headless browser scripts.

If you want to change the real game, start from Miktaew's repositories, not from this one. Miktaew asks anyone who makes a
mod or a project based on the game to say that it is a mod and not an original creation, and to link to the original.
This fork does both.
