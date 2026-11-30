# Horizon

A collection of small apps that each run once a day on GitHub Actions, pull live
real-world data, and commit their output back to this repo. Git is the database:
after a year of daily runs, the history itself becomes the product.

Idea backlog and priorities: [IDEAS.md](IDEAS.md).

## Apps

| App | What it does | Schedule |
|---|---|---|
| [Earth Flipbook](apps/earth-flipbook) | NASA EPIC photo of Earth → daily braille-art frame | daily 06:00 UTC |

## Layout

```
apps/<app-name>/            one folder per app
  index.ts                  the daily job
  README.md                 what it does, how to run it
  data/                     output committed by the job
.github/workflows/<app-name>.yml   one workflow per app
```

## Run locally

Requires [Bun](https://bun.sh).

```bash
bun install
bun run flipbook
```

## Rules

1. **Simplest thing that works.** Only the code an app needs. No speculative features,
   config, abstractions, or shared libraries until two apps actually need the same code.
2. **No known issues left behind.** If a limitation is accepted, document it in the
   app's README.
3. **Organized structure.** Simple does not mean messy: every app follows the layout
   above.
