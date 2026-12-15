#!/usr/bin/env node
'use strict';

// Supported operations: addition, subtraction, multiplication, and division.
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
};

function calculate(operation, first, second) {
  if (!Object.prototype.hasOwnProperty.call(operations, operation)) {
    throw new Error(
      `Unsupported operation "${operation}". Use addition, subtraction, multiplication, or division.`,
    );
  }

  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    throw new Error('Both operands must be valid numbers.');
  }

  return operations[operation](first, second);
}

function main(args) {
  if (args.length !== 3) {
    throw new Error(
      'Usage: node src/calculator.js <addition|subtraction|multiplication|division> <first-number> <second-number>',
    );
  }

  const [operation, firstInput, secondInput] = args;
  if (firstInput.trim() === '' || secondInput.trim() === '') {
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
