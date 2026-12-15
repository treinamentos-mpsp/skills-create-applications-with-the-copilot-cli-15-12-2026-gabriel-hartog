'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');
const { calculate } = require('../calculator');

const calculatorPath = path.join(__dirname, '..', 'calculator.js');

test('calculates the addition example and handles signed, decimal, and zero operands', () => {
  assert.equal(calculate('addition', 2, 3), 5);
  assert.equal(calculate('addition', -2, 3), 1);
  assert.equal(calculate('addition', 0.1, 0.2), 0.30000000000000004);
  assert.equal(calculate('addition', 0, 0), 0);
});

test('calculates the subtraction example and handles signed and decimal operands', () => {
  assert.equal(calculate('subtraction', 10, 4), 6);
  assert.equal(calculate('subtraction', 3, 5), -2);
  assert.equal(calculate('subtraction', 5.5, 2.25), 3.25);
});

test('calculates the multiplication example and handles zero and signed operands', () => {
  assert.equal(calculate('multiplication', 45, 2), 90);
  assert.equal(calculate('multiplication', 7, 0), 0);
  assert.equal(calculate('multiplication', -3, 2), -6);
});

test('calculates the division example and handles fractional and signed results', () => {
  assert.equal(calculate('division', 20, 5), 4);
  assert.equal(calculate('division', 7, 2), 3.5);
  assert.equal(calculate('division', -9, 3), -3);
});

test('rejects division by positive or negative zero', () => {
  assert.throws(() => calculate('division', 1, 0), /Division by zero/);
  assert.throws(() => calculate('division', 1, -0), /Division by zero/);
});

test('calculates modulo and rejects a zero divisor', () => {
  assert.equal(calculate('modulo', 7, 3), 1);
  assert.equal(calculate('modulo', -7, 3), -1);
  assert.equal(calculate('modulo', 5.5, 2), 1.5);
  assert.throws(() => calculate('modulo', 1, 0), /Modulo by zero/);
  assert.throws(() => calculate('modulo', 1, -0), /Modulo by zero/);
});

test('calculates exponentiation and rejects non-real or non-finite results', () => {
  assert.equal(calculate('exponentiation', 2, 3), 8);
  assert.equal(calculate('exponentiation', 4, -0.5), 0.5);
  assert.throws(() => calculate('exponentiation', -1, 0.5), /finite real number/);
  assert.throws(() => calculate('exponentiation', 0, -1), /finite real number/);
  assert.throws(() => calculate('exponentiation', 10, 1000), /finite real number/);
});

test('calculates square roots and rejects negative or invalid operands', () => {
  assert.equal(calculate('squareRoot', 9), 3);
  assert.equal(calculate('squareRoot', 0), 0);
  assert.equal(calculate('squareRoot', 2), Math.sqrt(2));
  assert.throws(() => calculate('squareRoot', -1), /negative number/);
  assert.throws(() => calculate('squareRoot', Number.NaN), /valid numbers/);
  assert.throws(() => calculate('squareRoot', Number.POSITIVE_INFINITY), /valid numbers/);
});

test('rejects unsupported operations and non-finite operands', () => {
  assert.throws(() => calculate('unknown', 5, 2), /Unsupported operation/);
  assert.throws(() => calculate('addition', Number.NaN, 2), /valid numbers/);
  assert.throws(() => calculate('addition', 2, Number.POSITIVE_INFINITY), /valid numbers/);
});

test('CLI prints the result for a valid calculation', () => {
  const result = spawnSync(process.execPath, [calculatorPath, 'addition', '2', '3'], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 0);
  assert.equal(result.stdout, '5\n');
  assert.equal(result.stderr, '');
});

test('CLI supports the new operations and reports their errors', () => {
  for (const [args, output] of [
    [['modulo', '7', '3'], '1\n'],
    [['exponentiation', '2', '3'], '8\n'],
    [['squareRoot', '9'], '3\n'],
  ]) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, output);
    assert.equal(result.stderr, '');
  }

  for (const [args, message] of [
    [['modulo', '7', '0'], /Modulo by zero/],
    [['exponentiation', '-1', '0.5'], /finite real number/],
    [['squareRoot', '-1'], /negative number/],
    [['squareRoot', ''], /valid numbers/],
    [['squareRoot'], /Usage:/],
    [['squareRoot', '9', '2'], /Usage:/],
  ]) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, message);
  }
});

test('CLI reports invalid arguments and division by zero', () => {
  const missingArguments = spawnSync(process.execPath, [calculatorPath], {
    encoding: 'utf8',
  });
  assert.equal(missingArguments.status, 1);
  assert.match(missingArguments.stderr, /Usage:/);

  const invalidOperand = spawnSync(
    process.execPath,
    [calculatorPath, 'addition', 'not-a-number', '2'],
    { encoding: 'utf8' },
  );
  assert.equal(invalidOperand.status, 1);
  assert.match(invalidOperand.stderr, /valid numbers/);

  const divisionByZero = spawnSync(
    process.execPath,
    [calculatorPath, 'division', '20', '0'],
    { encoding: 'utf8' },
  );
  assert.equal(divisionByZero.status, 1);
  assert.match(divisionByZero.stderr, /Division by zero/);
});
