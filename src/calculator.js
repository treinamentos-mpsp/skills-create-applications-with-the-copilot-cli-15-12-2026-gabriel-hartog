#!/usr/bin/env node
'use strict';

// Supported operations: addition, subtraction, multiplication, division, modulo, exponentiation, and square root.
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
  modulo: (first, second) => {
    if (second === 0) {
      throw new Error('Modulo by zero is not allowed.');
    }

    return first % second;
  },
  exponentiation: (first, second) => {
    const result = first ** second;
    if (!Number.isFinite(result)) {
      throw new Error('Exponentiation must produce a finite real number.');
    }

    return result;
  },
  squareRoot: (first) => {
    if (first < 0) {
      throw new Error('Square root of a negative number is not allowed.');
    }

    return Math.sqrt(first);
  },
};

function calculate(operation, first, second) {
  if (!Object.prototype.hasOwnProperty.call(operations, operation)) {
    throw new Error(
      `Unsupported operation "${operation}". Use addition, subtraction, multiplication, division, modulo, exponentiation, or squareRoot.`,
    );
  }

  if (!Number.isFinite(first) || (operation !== 'squareRoot' && !Number.isFinite(second))) {
    throw new Error('Both operands must be valid numbers.');
  }

  return operations[operation](first, second);
}

function main(args) {
  if (args.length !== (args[0] === 'squareRoot' ? 2 : 3)) {
    throw new Error(
      'Usage: node src/calculator.js <addition|subtraction|multiplication|division|modulo|exponentiation> <first-number> <second-number> OR node src/calculator.js squareRoot <number>',
    );
  }

  const [operation, firstInput, secondInput] = args;
  if (firstInput.trim() === '' || (secondInput !== undefined && secondInput.trim() === '')) {
    throw new Error('Both operands must be valid numbers.');
  }

  const result = calculate(operation, Number(firstInput), Number(secondInput));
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

module.exports = { calculate };
