const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { calculate } = require("../calculator");

const calculatorPath = require.resolve("../calculator");

test("adds numbers, including negative and decimal values", () => {
  assert.equal(calculate(2, "+", 3), 5);
  assert.equal(calculate(-2, "+", 0.5), -1.5);
});

test("subtracts numbers, including negative results", () => {
  assert.equal(calculate(10, "-", 4), 6);
  assert.equal(calculate(3, "-", 8), -5);
});

test("multiplies numbers, including negative values", () => {
  assert.equal(calculate(45, "*", 2), 90);
  assert.equal(calculate(-3, "*", 2), -6);
});

test("divides numbers, including decimal and negative results", () => {
  assert.equal(calculate(20, "/", 5), 4);
  assert.equal(calculate(-9, "/", 2), -4.5);
});

test("rejects division by positive or negative zero", () => {
  assert.throws(() => calculate(1, "/", 0), /Cannot divide by zero/);
  assert.throws(() => calculate(1, "/", -0), /Cannot divide by zero/);
});

test("rejects unsupported operations", () => {
  assert.throws(() => calculate(2, "^", 3), /Unsupported operation: \^/);
});

test("CLI prints results for the examples in the image", () => {
  for (const [left, operator, right, expected] of [
    ["2", "+", "3", "5"],
    ["10", "-", "4", "6"],
    ["45", "*", "2", "90"],
    ["20", "/", "5", "4"],
  ]) {
    const result = spawnSync(
      process.execPath,
      [calculatorPath, left, operator, right],
      { encoding: "utf8" },
    );

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI reports division by zero and exits unsuccessfully", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "20", "/", "0"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Cannot divide by zero/);
});

test("CLI rejects invalid operands and unsupported operations", () => {
  const invalidOperand = spawnSync(
    process.execPath,
    [calculatorPath, "abc", "+", "2"],
    { encoding: "utf8" },
  );
  assert.equal(invalidOperand.status, 1);
  assert.match(invalidOperand.stderr, /valid finite numbers/);

  const unsupportedOperation = spawnSync(
    process.execPath,
    [calculatorPath, "2", "^", "3"],
    { encoding: "utf8" },
  );
  assert.equal(unsupportedOperation.status, 1);
  assert.match(unsupportedOperation.stderr, /Unsupported operation/);
});

test("CLI prints usage when arguments are missing", () => {
  const result = spawnSync(process.execPath, [calculatorPath], {
    encoding: "utf8",
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Usage:/);
});
