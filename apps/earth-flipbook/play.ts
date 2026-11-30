import { Glob } from 'bun'
import { existsSync } from 'node:fs'

// Play saved frames in the terminal, oldest first.
const FPS = 8
const DATA_DIR = `${import.meta.dir}/data`

const frames = existsSync(DATA_DIR)
    ? (await Array.fromAsync(new Glob('*/*/*.ansi').scan(DATA_DIR))).sort()
    : []
if (frames.length === 0) {
    console.log('No frames yet. Run: bun run flipbook')
    process.exit(0)
}

process.stdout.write('\x1b[2J') // clear screen
for (const frame of frames) {
    // Cursor home, draw over previous frame.
    process.stdout.write(
        '\x1b[H' + (await Bun.file(`${DATA_DIR}/${frame}`).text()),
    )

    await Bun.sleep(1000 / FPS)
}
