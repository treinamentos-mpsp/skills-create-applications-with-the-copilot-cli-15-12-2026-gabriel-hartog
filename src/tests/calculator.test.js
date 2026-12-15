'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');
const { calculate, modulo, power, squareRoot } = require('../calculator');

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

test('rejects unsupported operations and non-finite operands', () => {
  assert.throws(() => calculate('unknown', 5, 2), /Unsupported operation/);
  assert.throws(() => calculate('addition', Number.NaN, 2), /valid numbers/);
  assert.throws(() => calculate('addition', 2, Number.POSITIVE_INFINITY), /valid numbers/);
});

test('calculates modulo and rejects a zero divisor', () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(calculate('modulo', -5, 2), -1);
  assert.throws(() => modulo(5, 0), /Modulo by zero/);
  assert.throws(() => modulo(Number.NaN, 2), /valid numbers/);
});

test('calculates powers and rejects results that are not real numbers', () => {
  assert.equal(power(2, 3), 8);
  assert.equal(calculate('power', 2, -2), 0.25);
  assert.equal(power(-2, 3), -8);
  assert.throws(() => power(-2, 0.5), /not a real number/);
  assert.throws(() => power(2, Number.POSITIVE_INFINITY), /valid numbers/);
});

test('calculates square roots and rejects negative or non-finite values', () => {
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(16), 4);
  assert.equal(squareRoot(81), 9);
  assert.equal(calculate('squareRoot', 2), Math.sqrt(2));
  assert.throws(() => squareRoot(-1), /negative number/);
  assert.throws(() => squareRoot(Number.NaN), /valid numbers/);
});

test('requires the correct number of operands for each operation', () => {
  assert.throws(() => calculate('addition', 2), /expects 2 operands/);
  assert.throws(() => calculate('squareRoot', 4, 2), /expects 1 operand/);
});

test('CLI prints the result for a valid calculation', () => {
  const result = spawnSync(process.execPath, [calculatorPath, 'addition', '2', '3'], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 0);
  assert.equal(result.stdout, '5\n');
  assert.equal(result.stderr, '');

  const squareRootResult = spawnSync(
    process.execPath,
    [calculatorPath, 'squareRoot', '81'],
    { encoding: 'utf8' },
  );
  assert.equal(squareRootResult.status, 0);
  assert.equal(squareRootResult.stdout, '9\n');
});

test('CLI runs the extended-operation examples shown in the image', () => {
  const examples = [
    { args: ['modulo', '5', '2'], expected: '1\n' },
    { args: ['power', '2', '3'], expected: '8\n' },
    { args: ['squareRoot', '16'], expected: '4\n' },
  ];

  for (const { args, expected } of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: 'utf8',
    });

    assert.equal(result.status, 0, `${args.join(' ')} should succeed`);
    assert.equal(result.stdout, expected);
    assert.equal(result.stderr, '');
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

  const negativeSquareRoot = spawnSync(
    process.execPath,
    [calculatorPath, 'squareRoot', '-1'],
    { encoding: 'utf8' },
  );
  assert.equal(negativeSquareRoot.status, 1);
  assert.match(negativeSquareRoot.stderr, /negative number/);
});
