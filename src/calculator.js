#!/usr/bin/env node
'use strict';

// Supported operations: addition, subtraction, multiplication, division,
// modulo, power (exponentiation), and squareRoot.
function validateFiniteNumbers(...values) {
  if (!values.every(Number.isFinite)) {
    throw new Error('Operands must be valid numbers.');
  }
}

function modulo(a, b) {
  validateFiniteNumbers(a, b);
  if (b === 0) {
    throw new Error('Modulo by zero is not allowed.');
  }

  return a % b;
}

function power(base, exponent) {
  validateFiniteNumbers(base, exponent);
  const result = base ** exponent;
  if (Number.isNaN(result)) {
    throw new Error('Power result is not a real number.');
  }

  return result;
}

function squareRoot(n) {
  validateFiniteNumbers(n);
  if (n < 0) {
    throw new Error('Square root of a negative number is not allowed.');
  }

  return Math.sqrt(n);
}

const operations = {
  addition: (first, second) => first + second,
  subtraction: (first, second) => first - second,
  multiplication: (first, second) => first * second,
  division: (first, second) => {
    if (second === 0) {
      throw new Error('Division by zero is not allowed.');
    }

    return first / second;
  },
  modulo,
  power,
  squareRoot,
};

function calculate(operation, ...operands) {
  if (!Object.prototype.hasOwnProperty.call(operations, operation)) {
    throw new Error(
      `Unsupported operation "${operation}". Use addition, subtraction, multiplication, division, modulo, power, or squareRoot.`,
    );
  }

  const expectedOperands = operation === 'squareRoot' ? 1 : 2;
  if (operands.length !== expectedOperands) {
    throw new Error(
      `Operation "${operation}" expects ${expectedOperands} operand${expectedOperands === 1 ? '' : 's'}.`,
    );
  }

  validateFiniteNumbers(...operands);
  return operations[operation](...operands);
}

function main(args) {
  if (args.length === 0) {
    throw new Error(
      'Usage: node src/calculator.js <addition|subtraction|multiplication|division|modulo|power> <first-number> <second-number>\n' +
        '       node src/calculator.js squareRoot <number>',
    );
  }

  const [operation, ...inputs] = args;
  if (inputs.some((input) => input.trim() === '')) {
    throw new Error('Operands must be valid numbers.');
  }

  const result = calculate(operation, ...inputs.map(Number));
  console.log(result);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
