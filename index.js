const fs = require('fs').promises;
const path = require('path');
const state = require('./src/state');
const { scanIssues } = require('./src/scanner');
const { fixIssue } = require('./src/fixer');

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

async function main() {
  try {
    let { issues = [], currentIndex = 0, results = [] } = await state.loadState();

    if (issues.length === 0) {
      await state.log('No queued issues, fetching new ones...');
      issues = await scanIssues();
      currentIndex = 0;
      results = [];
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
  } catch (error) {
    await state.log(`Critical error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
