import { describe, expect, it } from 'vitest';

import { PolicyBenefitsCalculator } from '../engine/PolicyBenefitsCalculator';
import { CalculatorOutput } from '../domain/CalculatorOutput';
import { Expense } from '../domain/Expense';
import { Policy } from '../domain/Policy';
import { readJsonFixture } from './testUtils';

describe('PolicyBenefitsCalculator integration', () => {
  it('calculates all 20 expenses and matches expected output', () => {
    const policy = readJsonFixture<Policy>(
      new URL('../data/policy.json', import.meta.url),
    );

    const expenses = readJsonFixture<Expense[]>(
      new URL('../data/expenses.json', import.meta.url),
    );

    const expectedOutput = readJsonFixture<CalculatorOutput>(
      new URL('../data/expected-output.json', import.meta.url),
    );

    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(policy, expenses);

    expect(output).toEqual(expectedOutput);
    expect(output.results).toHaveLength(20);
  });
});