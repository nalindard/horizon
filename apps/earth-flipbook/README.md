# Earth Flipbook

Every day, fetches NASA's full-disc photo of Earth (EPIC camera on the DSCOVR
satellite, ~1.5M km away) and saves it as colored braille text art. Each day is one
frame. Played in order, the frames become a flipbook of Earth through the seasons.

## Run

```bash
bun run flipbook        # fetch any missing frames
bun run flipbook:play   # play all frames in the terminal (needs ≥160 cols × 81 rows)
```

No API key needed: it uses the open EPIC API at `https://epic.gsfc.nasa.gov/api/natural`.

## How it works

1. Lists the latest available EPIC dates (NASA publishes a few days late, sometimes in
   batches) and checks the last 7, so a batch never leaves gaps.
2. For each date without a frame, picks the photo whose center is closest to longitude
   80°E, so every frame shows the same side of Earth.
3. Downscales the 2048px JPG to a 320×320 dot grid and dithers it into braille
   characters (2×4 dots each), colored by the average color of each character.

## Output

```
data/YYYY/MM/DD.ansi   colored frame for terminals (cat it, or use flipbook:play)
data/YYYY/MM/DD.txt    plain frame, readable on GitHub
```

The first line of each frame is the photo's UTC time and center coordinates.

## Limits

- If the daily job is down for more than 7 EPIC dates in a row, those days are skipped.
  To backfill, raise `SETTINGS.lookback` in `index.ts` for one run.
- About 185 KB per day (~68 MB per year before git compression; git stores it ~6x smaller, ~12 MB per year).
