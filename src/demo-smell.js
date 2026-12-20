// Intentional code smells for end-to-end SonarCloud smoke test
function demoHelper() {
  var legacy = 'test';
  const unusedVar = 42;
  return legacy;
}

module.exports = { demoHelper };
