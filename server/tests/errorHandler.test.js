const assert = require("node:assert/strict");

const errorHandler = require("../middleware/errorHandler");

function testDuplicateKeyMapsTo409() {
  const err = {
    code: 11000,
    keyValue: { email: "duplicate@example.com" },
  };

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

  errorHandler(err, {}, res, () => {});

  assert.equal(statusCode, 409);
  assert.equal(payload.success, false);
  assert.match(payload.message, /email/i);
}

function testCastErrorMapsTo400() {
  const err = {
    name: "CastError",
    value: "bad-id",
  };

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

  errorHandler(err, {}, res, () => {});

  assert.equal(statusCode, 400);
  assert.equal(payload.success, false);
  assert.match(payload.message, /invalid id format/i);
}

module.exports = {
  testDuplicateKeyMapsTo409,
  testCastErrorMapsTo400,
};
