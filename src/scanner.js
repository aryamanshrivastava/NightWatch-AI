const state = require('./state');

async function scanIssues() {
  const projectKey = process.env.SONAR_PROJECT_KEY;
  const token = process.env.SONAR_TOKEN;

  if (!projectKey) {
    throw new Error('SONAR_PROJECT_KEY is not set');
  }

  const org = process.env.SONAR_ORGANIZATION || projectKey.split('_')[0];
  const url = `https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(projectKey)}&organization=${encodeURIComponent(org)}&resolved=false`;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(url, { headers });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`SonarCloud API error: ${response.status} ${response.statusText} - ${body}`);
  }

  const data = await response.json();
  const allIssues = Array.isArray(data.issues) ? data.issues : [];

  const safeIssues = allIssues.filter(
    (issue) =>
      issue.type === 'CODE_SMELL' ||
      issue.severity === 'MAJOR' ||
      issue.severity === 'MINOR' ||
      issue.severity === 'INFO'
  );

  await state.log(`Scanned ${safeIssues.length} safe issues for ${projectKey}`);
  return safeIssues;
}

module.exports = { scanIssues };
