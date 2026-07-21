import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const stateDir = resolve(rootDir, '.cache')
const stateFile = resolve(stateDir, 'dev-full.json')

if (!existsSync(stateFile)) {
  console.log('No running dev:full process was found.')
  process.exit(0)
}

let state
try {
  state = JSON.parse(await readFile(stateFile, 'utf8'))
} catch {
  console.log('State file is invalid. Removing it.')
  await mkdir(stateDir, { recursive: true })
  await writeFile(stateFile, JSON.stringify({ pids: [] }, null, 2))
  process.exit(0)
}

const pids = Array.isArray(state?.pids) ? state.pids : []
if (pids.length === 0) {
  console.log('No running dev:full process was found.')
  process.exit(0)
}

for (const pid of pids) {
  try {
    execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    console.log(`Stopped process ${pid}`)
  } catch {
    console.log(`Could not stop process ${pid} or it was already closed.`)
  }
}

await writeFile(stateFile, JSON.stringify({ pids: [], stoppedAt: new Date().toISOString() }, null, 2))
console.log('All dev:full processes have been stopped.')
