const express = require('express')
const path = require('path')
const { execSync } = require('child_process')

const app = express()
const PORT = process.env.PORT || 8190

function runJson(cmd) {
  try {
    const out = execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    return { ok: true, data: JSON.parse(out) }
  } catch (e) {
    return { ok: false, error: e.stderr?.toString() || e.message }
  }
}

app.use(express.static(path.join(__dirname, 'public')))

app.get('/api/dashboard', (req, res) => {
  const agents = runJson('openclaw agents list --json')
  const cron = runJson('openclaw cron list --json')

  let statusText = ''
  try {
    statusText = execSync('openclaw status | sed -n "1,22p"', { encoding: 'utf8' })
  } catch (e) {
    statusText = e.stderr?.toString() || e.message
  }

  res.json({
    ok: true,
    generatedAt: new Date().toISOString(),
    agents,
    cron,
    statusText,
  })
})

app.listen(PORT, () => {
  console.log(`Agent Team Dashboard: http://localhost:${PORT}`)
})
