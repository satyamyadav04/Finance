const authTests = require("./auth.middleware.test");
const errorHandlerTests = require("./errorHandler.test");

const tests = [
  ["authorize allows permitted role", authTests.testAuthorizeAllowsPermittedRole],
  ["authorize blocks forbidden role", authTests.testAuthorizeBlocksForbiddenRole],
  ["errorHandler maps duplicate key to 409", errorHandlerTests.testDuplicateKeyMapsTo409],
  ["errorHandler maps cast error to 400", errorHandlerTests.testCastErrorMapsTo400],
];

let passed = 0;

for (const [name, fn] of tests) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (error) {
    console.error(`FAIL: ${name}`);
    console.error(error);
    process.exit(1);
  }
}

console.log(`All tests passed (${passed}/${tests.length}).`);
