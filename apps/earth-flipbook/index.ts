import jpeg from 'jpeg-js'

// Daily NASA EPIC Earth photo -> braille-art frame.
const PATHS = {
    api: 'https://epic.gsfc.nasa.gov/api/natural',
    archive: 'https://epic.gsfc.nasa.gov/archive/natural',
    dataDir: `${import.meta.dir}/data`,
} as const

const SETTINGS = {
    facingLon: 80, // Longitude (°E) to face the camera.
    lookback: 7, // Latest dates to recheck (EPIC publishes in batches).
    cols: 160, // Frame width in chars. Height = cols / 2.
    saturation: 2.5, // 1 = original color.
    brightness: 1.8,
} as const

type EpicImage = {
    image: string
    date: string // "YYYY-MM-DD HH:MM:SS" (UTC)
    centroid_coordinates: { lat: number; lon: number }
}

async function get(url: string): Promise<Response> {
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`)
    return res
}

function lonDistance(a: number, b: number): number {
    const d = Math.abs(a - b) % 360
    return Math.min(d, 360 - d)
}

// 4x4 dither thresholds: brightness -> dot density.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
    (v) => (v + 0.5) / 16,
)

// Braille bit per dot in a 2x4 cell.
const DOT_BITS = [
    [0x01, 0x08],
    [0x02, 0x10],
    [0x04, 0x20],
    [0x40, 0x80],
]

function render(
    rgba: Uint8Array,
    width: number,
    height: number,
): { ansi: string; txt: string } {
    const cols = SETTINGS.cols
    const rows = cols / 2

    // Downscale: average each source block into one dot.
    const w = cols * 2
    const h = rows * 4
    const px = new Float32Array(w * h * 3)
    for (let y = 0; y < h; y++) {
        const y0 = Math.floor((y * height) / h)
        const y1 = Math.floor(((y + 1) * height) / h)
        for (let x = 0; x < w; x++) {
            const x0 = Math.floor((x * width) / w)
            const x1 = Math.floor(((x + 1) * width) / w)
            let r = 0,
                g = 0,
                b = 0
            for (let sy = y0; sy < y1; sy++) {
                for (let sx = x0; sx < x1; sx++) {
                    const i = (sy * width + sx) * 4
                    r += rgba[i]!
                    g += rgba[i + 1]!
                    b += rgba[i + 2]!
                }
            }
            const n = (y1 - y0) * (x1 - x0)
            const o = (y * w + x) * 3
            px[o] = r / n
            px[o + 1] = g / n
            px[o + 2] = b / n
        }
    }

    let ansi = ''
    let txt = ''
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            let bits = 0,
                r = 0,
                g = 0,
                b = 0
            for (let dy = 0; dy < 4; dy++) {
                for (let dx = 0; dx < 2; dx++) {
                    const x = col * 2 + dx
                    const y = row * 4 + dy
                    const o = (y * w + x) * 3
                    r += px[o]!
                    g += px[o + 1]!
                    b += px[o + 2]!
                    const lum =
                        (0.299 * px[o]! +
                            0.587 * px[o + 1]! +
                            0.114 * px[o + 2]!) /
                        255
                    if (lum > BAYER[(y % 4) * 4 + (x % 4)]!)
                        bits |= DOT_BITS[dy]![dx]!
                }
            }
            if (bits === 0) {
                ansi += ' '
                txt += ' '
                continue
            }
            // Average dot color, saturated and brightened (EPIC color is muted).
            const gray = (0.299 * r + 0.587 * g + 0.114 * b) / 8
            const tone = (c: number) =>
                Math.max(
                    0,
                    Math.min(
                        255,
                        Math.round(
                            (gray + (c / 8 - gray) * SETTINGS.saturation) *
                                SETTINGS.brightness,
                        ),
                    ),
                )
            const char = String.fromCharCode(0x2800 + bits)
            ansi += `\x1b[38;2;${tone(r)};${tone(g)};${tone(b)}m${char}`
            txt += char
        }
        ansi += '\x1b[0m\n'
        txt = txt.trimEnd() + '\n'
    }
    return { ansi, txt }
}

const dates = (await (await get(`${PATHS.api}/available`)).json()) as string[]

for (const day of dates.slice(-SETTINGS.lookback)) {
    const [y, m, d] = day.split('-')
    const base = `${PATHS.dataDir}/${y}/${m}/${d}`
    if (await Bun.file(`${base}.txt`).exists()) continue // .txt written last = day done.

    const images = (await (
        await get(`${PATHS.api}/date/${day}`)
    ).json()) as EpicImage[]
    if (images.length === 0) continue
    const pick = images.reduce((best, img) =>
        lonDistance(img.centroid_coordinates.lon, SETTINGS.facingLon) <
        lonDistance(best.centroid_coordinates.lon, SETTINGS.facingLon)
            ? img
            : best,
    )

    const file = await (
        await get(`${PATHS.archive}/${y}/${m}/${d}/jpg/${pick.image}.jpg`)
    ).arrayBuffer()
    const { data, width, height } = jpeg.decode(new Uint8Array(file), {
        useTArray: true,
    })
    const { ansi, txt } = render(data, width, height)

    const { lat, lon } = pick.centroid_coordinates
    const header = `${pick.date} UTC · centered on ${lat.toFixed(1)}°, ${lon.toFixed(1)}° · NASA EPIC / DSCOVR\n`
    await Bun.write(`${base}.ansi`, header + ansi)
    await Bun.write(`${base}.txt`, header + txt)
    console.log(`saved ${y}/${m}/${d} (${pick.image})`)
}
