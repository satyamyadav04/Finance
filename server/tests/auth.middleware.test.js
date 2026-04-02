const assert = require("node:assert/strict");

const { authorize } = require("../middleware/auth");

function testAuthorizeAllowsPermittedRole() {
  const req = { user: { role: "admin" } };
  const res = {
    status() {
      throw new Error("status should not be called for authorized users");
    },
  };

  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  authorize("admin", "analyst")(req, res, next);

  assert.equal(nextCalled, true);
}

function testAuthorizeBlocksForbiddenRole() {
  const req = { user: { role: "viewer" } };
  let statusCode;
  let payload;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      payload = body;
      return this;
    },
  };

  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  authorize("admin")(req, res, next);

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 403);
  assert.equal(payload.success, false);
  assert.match(payload.message, /not authorized/i);
}

module.exports = {
  testAuthorizeAllowsPermittedRole,
  testAuthorizeBlocksForbiddenRole,
};