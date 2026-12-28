import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import { Router } from 'express'

const router = Router()
const run = promisify(execFile)
const stopScript = path.join(import.meta.dirname, '..', '..', '..', 'scripts', 'stop.ps1')

// The script stops this process and all its children, so it has to run in a process of its own.
const START_STOP_SCRIPT =
  'Start-Process powershell.exe -WindowStyle Hidden -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$env:STOP_SCRIPT`" -CloseTab"'

router.post('/stop', async (_req, res) => {
  await run('powershell.exe', ['-NoProfile', '-Command', START_STOP_SCRIPT], {
    env: { ...process.env, STOP_SCRIPT: stopScript },
    windowsHide: true,
  })
  res.on('finish', () => process.exit())
  res.status(204).end()
})

export default router
