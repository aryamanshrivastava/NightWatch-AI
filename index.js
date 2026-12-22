const fs = require('fs').promises;
const path = require('path');
const state = require('./src/state');
const { scanIssues } = require('./src/scanner');
const { fixIssue } = require('./src/fixer');

const NIGHT_SHIFT_HOURS = Number(process.env.NIGHT_SHIFT_HOURS || 6.5);
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MINUTES || 30) * 60 * 1000;
const RUN_ONCE = process.argv.includes('--once');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function writeMorningReport(results) {
  const reportDate = new Date().toISOString().split('T')[0];
  const fixed = results.filter((r) => r.fixed);
  const failed = results.filter((r) => !r.fixed);

  const formatList = (items, emptyText) =>
    items.length > 0
      ? items.map((r) => `- \`${r.key}\`: ${r.details.split('\n')[0]}`).join('\n')
      : `- ${emptyText}`;

  const reportContent = `# Morning Report - ${reportDate}

## Fixed Issues (${fixed.length})
${formatList(fixed, 'None')}

## Failed Attempts (${failed.length})
${formatList(failed, 'None')}
`;

  const reportPath = path.join(state.RUNS_DIR, `morning-report-${reportDate}.md`);
  await fs.writeFile(reportPath, reportContent);
  await state.log(`Morning report written to ${reportPath}`);
}

async function runPass() {
  let { issues = [], currentIndex = 0, results = [] } = await state.loadState();

  if (issues.length === 0 || currentIndex >= issues.length) {
    await state.log('Polling SonarCloud for open issues...');
    issues = await scanIssues();
    currentIndex = 0;
    await state.saveState({ issues, currentIndex, results });
  } else {
    await state.log(`Resuming from issue ${currentIndex + 1}/${issues.length}`);
  }

  for (let i = currentIndex; i < issues.length; i++) {
    const issue = issues[i];
    await state.log(`Processing issue ${i + 1}/${issues.length}: ${issue.key}`);

    const result = await fixIssue(issue);
    results.push(result);

    if (result.fixed) {
      await state.log(`Fixed issue ${issue.key}`);
    } else {
      await state.log(`Failed to fix issue ${issue.key}: ${result.details}`);
    }

    await state.saveState({ issues, currentIndex: i + 1, results });
  }

  await writeMorningReport(results);
}

async function main() {
  const startTime = Date.now();
  const endTime = startTime + NIGHT_SHIFT_HOURS * 60 * 60 * 1000;

  await state.log(
    RUN_ONCE
      ? 'Starting NightWatch AI (single-pass mode)'
      : `Starting NightWatch AI overnight shift (${NIGHT_SHIFT_HOURS}h)`
  );

  try {
    do {
      await runPass();

      if (RUN_ONCE || Date.now() >= endTime) {
        break;
      }

      const remainingMin = Math.max(1, Math.round((endTime - Date.now()) / 60000));
      await state.log(
        `Shift active (${remainingMin}m remaining). Sleeping ${POLL_INTERVAL_MS / 60000}m before next scan...`
      );
      await sleep(POLL_INTERVAL_MS);
    } while (Date.now() < endTime);

    await state.log('NightWatch AI shift complete.');
  } catch (error) {
    await state.log(`Critical error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
