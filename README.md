# NightWatch-AI — Tech Debt Night Crew

An autonomous overnight agent team built for the **WeMakeDevs Night Shift Hackathon** (sponsored by **Sonar** and **Future AGI**). NightWatch-AI monitors your SonarQube Cloud project, picks safe tech-debt issues, hands them to **Tirion** to fix, verifies the changes with tests, and leaves a **Morning Report** waiting for you.

## How the Agents Work

1. **Scanner Agent ([src/scanner.js](src/scanner.js))**
   - Queries the SonarCloud REST API (`/api/issues/search`) for open, low-risk issues (`CODE_SMELL`, `MAJOR`, `MINOR`, `INFO`) on `SONAR_PROJECT_KEY`.
   - Queues the issues into persistent disk state.
2. **Fixer Agent ([src/fixer.js](src/fixer.js))**
   - Picks each queued issue and invokes `tirion --prompt "..."` to generate and apply a fix.
   - Runs `npm test` after each fix to verify nothing broke.
3. **Crash-Safe State & Logging ([src/state.js](src/state.js) & [index.js](index.js))**
   - Saves progress (`issues`, `currentIndex`, `results`) to `runs/state.json` after every issue.
   - If the process is killed mid-run (pull-the-plug test), restarting `npm start` resumes from `currentIndex` instead of starting over.
   - Appends timestamped logs of every step to `runs/night-shift.log`.
   - Writes a summary to `runs/morning-report-<YYYY-MM-DD>.md` when done.

## Setup

### Prerequisites
- **Node.js** 22.18+
- **Tirion CLI** (`curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh`)
- **Ollama** with `qwen3:8b` (`ollama pull qwen3:8b`)
- **SonarQube Cloud** account & token

### Install
```bash
npm install
cp .env.example .env
```

Set your environment variables:
```bash
export SONAR_PROJECT_KEY=aryamanshrivastava_night-shift
export SONAR_TOKEN=<your_sonarcloud_token>
export OLLAMA_MODEL=qwen3:8b
```

## Run

```bash
npm start
```

### Pull-the-Plug (Crash-Resume) Test
1. Start `npm start` while issues are queued.
2. Press `Ctrl+C` mid-run after at least one issue is processed.
3. Run `npm start` again—it will log `Resuming from issue <N>/<total>` and continue from `runs/state.json`.

## AI Tools Used
- **Tirion** (Sonar) — primary coding agent used to scaffold the plan/project and fix SonarQube issues via `tirion --prompt`.
- **Omega** (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`) — agent framework & memory/state foundation.
- **Ollama (`qwen3:8b`)** — local LLM powering Tirion.
- **Antigravity** — used for debugging, code review, and documentation updates.
