const fs = require('fs').promises;
const path = require('path');

const RUNS_DIR = path.join(process.cwd(), 'runs');
const STATE_FILE = path.join(RUNS_DIR, 'state.json');
const LOG_FILE = path.join(RUNS_DIR, 'night-shift.log');

async function ensureRunsDir() {
  await fs.mkdir(RUNS_DIR, { recursive: true });
}

async function saveState(state) {
  await ensureRunsDir();
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2));
}

async function loadState() {
  await ensureRunsDir();
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { issues: [], currentIndex: 0, results: [] };
  }
}

async function log(message) {
  await ensureRunsDir();
  const timestamp = new Date().toISOString();
  const line = `${timestamp} ${message}\n`;
  console.log(line.trimEnd());
  await fs.appendFile(LOG_FILE, line);
}

module.exports = { saveState, loadState, log, RUNS_DIR };
