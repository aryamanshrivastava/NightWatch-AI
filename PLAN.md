## NightWatch-AI — Tech Debt Night Crew Plan

### 1. Scanner Agent
- Fetches SonarQube Cloud issues for `aryamanshrivastava_night-shift` using @future-agi/omega-core's API integration.
- Triggers on nightly schedule via cron or task scheduler.
- Outputs issues to a JSON file in `runs/` directory.

### 2. Fixer Agent
- Uses `tirion --prompt` to generate fix suggestions for each SonarQube issue.
- Applies fixes via `apply_patch` for targeted edits.
- Runs `npm test` post-fix to validate changes.
- Logs fix attempts and outcomes in `runs/`.

### 3. Disk State Saving
- Periodically saves Fixer agent state (e.g., current issue index) to `omega-memory` using @future-agi/omega-memory.
- Ensures crash-resume capability by persisting progress.

### 4. Logging
- All scanner/fixer activity logged to `runs/` with timestamps.
- Includes error logs, fix details, and test results.

### 5. Morning Report
- Generates a markdown summary of previous night's work:
  - Fixed issues
  - Failed tests
  - Blockers
- Outputs to `runs/morning-report-<date>.md`.
- Triggered via `tirion --report` command.