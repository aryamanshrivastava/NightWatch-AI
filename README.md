# Node.js Tech Debt Night Crew

## Setup
1. Clone repo
2. `npm install`
3. Create `.env.example` with your SonarQube token
4. Run `npm start` to begin nightly scan

## Run
- `npm run scan`: Fetch SonarQube issues
- `npm run fix`: Auto-fix issues with tirion
- `npm run report`: Generate morning report

## Files
- `PLAN.md`: Workflow plan
- `src/state.js`: State persistence
- `runs/`: Logs and state files