import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const stateDir = resolve(rootDir, '.cache')
const stateFile = resolve(stateDir, 'dev-full.json')

await mkdir(stateDir, { recursive: true })

try {
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      "$pids = Get-NetTCPConnection -LocalPort 5173 -State Listen | Select-Object -ExpandProperty OwningProcess -Unique; if ($pids) { Stop-Process -Id $pids -Force }",
    ],
    { stdio: 'ignore' },
  )
} catch {
  // If nothing is using the port, continue normally.
}

try {
  const existing = JSON.parse(await readFile(stateFile, 'utf8'))
  const existingPids = Array.isArray(existing?.pids) ? existing.pids : []
  const alivePids = existingPids.filter((pid) => {
    try {
      process.kill(Number(pid), 0)
      return true
    } catch {
      return false
    }
  })

  if (alivePids.length > 0) {
    console.log('dev:full is already running. Use npm run stop:full first if needed.')
    process.exit(0)
  }

  await writeFile(stateFile, JSON.stringify({ pids: [], recoveredAt: new Date().toISOString() }, null, 2))
} catch {
  // No previous state file.
}

const server = await createServer({
  root: rootDir,
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
})

await server.listen()

await writeFile(
  stateFile,
  JSON.stringify({ pids: [process.pid], startedAt: new Date().toISOString() }, null, 2),
)

const cleanup = async () => {
  try {
    await server.close()
  } catch {
    // ignore close issues
  }

  try {
    await writeFile(stateFile, JSON.stringify({ pids: [], stoppedAt: new Date().toISOString() }, null, 2))
  } catch {
    // ignore cleanup issues
  }
}

process.on('SIGINT', async () => {
  await cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await cleanup()
  process.exit(0)
})

console.log('dev:full started on http://localhost:5173')
