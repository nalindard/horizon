# Horizon — Ideas

Horizon is a single repo that hosts multiple long-running, daily cron applications.
Each app runs once a day (GitHub Actions schedule), pulls live real-world data, and
commits its output back to git. Git is the database: after a year of runs, the
accumulated history becomes the product.

Apps are built **one at a time**, in the priority order below.

| Priority | App            | Lane                                          | Status  |
| -------- | -------------- | --------------------------------------------- | ------- |
| 1        | Earth Flipbook | Live NASA data                                | Planned |
| 2        | Living Forest  | Self-evolving nature sim, driven by real data | Planned |
| 3        | Coral Reef     | Self-evolving nature sim, driven by real data | Planned |

---

## 1. Earth Flipbook

**Idea:** Every day, fetch NASA's full-disc photo of Earth and render it as
high-resolution text art. Each day becomes one frame of a flipbook.

- **Data source:** NASA EPIC (DSCOVR satellite, ~1.5M km away), daily full-disc
  "natural color" Earth images. Metadata API: `https://epic.gsfc.nasa.gov/api/natural`
  (also available via `api.nasa.gov` with an API key).
- **Transform:** Image → braille / Unicode-block art (2×4 dots per character, much
  finer than a plain ASCII ramp), with color preserved.
- **Output per day:** text frame in multiple formats (e.g. `.ansi`, `.html`, `.txt`)
  plus metadata (timestamp, satellite position, sun angle).
- **Accumulation:** frames compile into a terminal-playable / browser-playable animation.
- **After 1 year:** Earth rotating through all four seasons — cloud systems,
  snow cover advancing and retreating, the terminator line shifting with the solstices.

## 2. Living Forest

**Idea:** An agent-based forest simulation that advances one simulated day per real
day, driven by the real weather of a real location. When the real place has a
drought, the forest in the repo suffers too.

- **Real input:** Open-Meteo daily weather (temperature, precipitation) for a fixed
  location. No API key needed.
- **Simulation:** seeds disperse, trees grow and compete for light, drought causes
  die-off, lightning sparks fires, burned land regrows (ecological succession).
- **State:** persisted in the repo between runs (compact, compressed).
- **Output per day:** rendered forest (text art) + stats (tree count, species mix,
  biomass, fires).
- **After 1 year:** a forest whose history mirrors a real year of weather; git history
  plays back its growth, disasters, and recovery.
- **Possible extension:** real NASA FIRMS fire detections near the location ignite fires
  in the simulated forest.

## 3. Coral Reef

**Idea:** A coral reef grid that grows over time and responds to real ocean
temperatures. Real marine heatwaves cause bleaching in the repo; cooler periods
allow recovery.

- **Real input:** NOAA Coral Reef Watch daily sea-surface temperature (SST) and
  Degree Heating Weeks (DHW) for a fixed reef location.
- **Simulation:** coral colonies grow, compete, and spread; heat stress bleaches
  them; prolonged stress kills them; algae and new recruits colonize dead areas.
- **State:** persisted in the repo between runs.
- **Output per day:** rendered reef (text art) + stats (live coral cover, bleached %,
  SST, DHW).
- **After 1 year:** a reef whose health tracks a real year of ocean heat — a visible
  record of real bleaching events.

---

## Open questions

- Location for Living Forest (real coordinates).
- Reef location for Coral Reef.
- Exact NOAA Coral Reef Watch endpoint/format to verify before building.
- Repo size budget for persisted state and daily frames (git vs. release assets).
- Notes: GitHub disables scheduled workflows after 60 days without repo activity;
  daily commits keep them alive. `api.nasa.gov` keys go in Actions secrets.
