const { execFile } = require('child_process');
const { promisify } = require('util');
const state = require('./state');

const execFileAsync = promisify(execFile);

async function fixIssue(issue) {
  const { key, message, component } = issue;
  const fileHint = component ? ` in ${component}` : '';
  const prompt = `Fix SonarQube issue ${key}${fileHint}: ${message}`;
  const tirionBin = process.env.TIRION_BIN || 'tirion';

  try {
    await state.log(`Running tirion for ${key}...`);
    const { stdout: fixOutput } = await execFileAsync(tirionBin, ['--prompt', prompt]);
    await state.log(`Tirion finished for ${key}`);

    await state.log(`Running npm test to verify ${key}...`);
    await execFileAsync('npm', ['test']);
    await state.log(`Fix verified for ${key}`);

    return { fixed: true, key, details: fixOutput.trim() || 'Fixed and verified' };
  } catch (error) {
    await state.log(`Error fixing issue ${key}: ${error.message}`);
    return { fixed: false, key, details: error.message };
  }
}

module.exports = { fixIssue };
