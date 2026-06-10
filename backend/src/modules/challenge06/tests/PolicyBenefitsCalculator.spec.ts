import { describe, expect, it } from 'vitest';

import { PolicyBenefitsCalculator } from '../engine/PolicyBenefitsCalculator';
import { Expense } from '../domain/Expense';
import { Policy } from '../domain/Policy';

const basePolicy: Policy = {
  policyNumber: 'POL-TEST',
  effectiveDate: '2024-01-01',
  expiryDate: '2024-12-31',
  currency: 'THB',
  deductible: {
    annualAmount: 0,
  },
  benefits: [
    {
      type: 'OUTPATIENT',
      annualLimit: 10000,
      subBenefits: [
        {
          name: 'Doctor Visit',
          limitPerVisit: 3000,
          visitsPerYear: 2,
        },
        {
          name: 'Diagnostic Tests',
          limitPerYear: 5000,
        },
      ],
    },
    {
      type: 'DENTAL',
      annualLimit: 10000,
      waitingPeriodDays: 90,
      subBenefits: [
        {
          name: 'Basic Dental',
          limitPerYear: 6000,
        },
      ],
    },
    {
      type: 'VISION',
      annualLimit: 3000,
      subBenefits: [
        {
          name: 'Eye Exam',
          limitPerVisit: 2000,
          visitsPerYear: 1,
        },
      ],
    },
  ],
  copay: {
    OUTPATIENT: {
      kind: 'PERCENTAGE',
      percentage: 20,
      maxPerVisit: 500,
    },
    DENTAL: {
      kind: 'PERCENTAGE',
      percentage: 30,
    },
    VISION: {
      kind: 'FIXED',
      fixedAmount: 300,
    },
  },
  exclusions: ['pre-existing', 'cosmetic'],
};

function expense(overrides: Partial<Expense>): Expense {
  return {
    expenseId: 'EXP-TEST',
    date: '2024-04-15',
    benefitType: 'OUTPATIENT',
    subBenefit: 'Doctor Visit',
    amount: 1000,
    diagnosis: 'General consultation',
    provider: 'Bangkok Hospital',
    ...overrides,
  };
}

describe('PolicyBenefitsCalculator', () => {
  it('approves a fully covered claim when no copay, deductible, or limit reduction applies', () => {
    const policy: Policy = {
      ...basePolicy,
      copay: {},
    };

    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(policy, [
      expense({
        amount: 1000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      coveredAmount: 1000,
      memberPays: 0,
      decision: 'APPROVED',
      reasonCodes: ['APPROVED_FULLY'],
    });
  });

  it('applies percentage copay', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        amount: 1000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 1000,
      coveredAmount: 800,
      copayAmount: 200,
      memberPays: 200,
      decision: 'PARTIALLY_COVERED',
    });
  });

  it('caps percentage copay by maxPerVisit', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        amount: 3000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 3000,
      coveredAmount: 2500,
      copayAmount: 500,
      memberPays: 500,
    });
  });

  it('applies fixed copay', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        benefitType: 'VISION',
        subBenefit: 'Eye Exam',
        amount: 1500,
        diagnosis: 'Routine eye examination',
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 1500,
      coveredAmount: 1200,
      copayAmount: 300,
      memberPays: 300,
      decision: 'PARTIALLY_COVERED',
      reasonCodes: ['FIXED_COPAY_APPLIED'],
    });
  });

  it('applies deductible before copay', () => {
    const policy: Policy = {
      ...basePolicy,
      deductible: {
        annualAmount: 1000,
      },
    };

    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(policy, [
      expense({
        amount: 2500,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 2500,
      deductibleAmount: 1000,
      copayAmount: 300,
      coveredAmount: 1200,
      memberPays: 1300,
      reasonCodes: ['DEDUCTIBLE_APPLIED', 'COPAY_APPLIED'],
    });
  });

  it('denies claim during waiting period', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        date: '2024-02-01',
        benefitType: 'DENTAL',
        subBenefit: 'Basic Dental',
        amount: 2000,
        diagnosis: 'Dental scaling',
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 0,
      coveredAmount: 0,
      memberPays: 2000,
      decision: 'DENIED',
      reasonCodes: ['WAITING_PERIOD_NOT_SERVED'],
    });
  });

  it('denies claim matching exclusion', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        amount: 2000,
        diagnosis: 'Pre-existing diabetes medication',
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 0,
      coveredAmount: 0,
      memberPays: 2000,
      decision: 'DENIED',
      reasonCodes: ['EXCLUSION_MATCHED'],
    });
  });

  it('applies per-visit limit', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        amount: 4500,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 3000,
      coveredAmount: 2500,
      copayAmount: 500,
      memberPays: 2000,
      reasonCodes: ['PER_VISIT_LIMIT_APPLIED', 'COPAY_APPLIED'],
    });
  });

  it('denies claim when visit limit is exhausted', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        expenseId: 'EXP-001',
        amount: 1000,
      }),
      expense({
        expenseId: 'EXP-002',
        amount: 1000,
      }),
      expense({
        expenseId: 'EXP-003',
        amount: 1000,
      }),
    ]);

    expect(output.results[2]).toMatchObject({
      expenseId: 'EXP-003',
      eligibleAmount: 0,
      coveredAmount: 0,
      decision: 'DENIED',
      reasonCodes: ['VISIT_LIMIT_EXHAUSTED'],
      remainingVisitLimit: 0,
    });
  });

  it('partially covers claim when sub-benefit yearly limit has remaining balance less than claim', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        expenseId: 'EXP-001',
        subBenefit: 'Diagnostic Tests',
        amount: 3000,
        diagnosis: 'Blood test',
      }),
      expense({
        expenseId: 'EXP-002',
        subBenefit: 'Diagnostic Tests',
        amount: 4000,
        diagnosis: 'MRI screening',
      }),
    ]);

    expect(output.results[1]).toMatchObject({
      expenseId: 'EXP-002',
      eligibleAmount: 2000,
      coveredAmount: 1600,
      copayAmount: 400,
      memberPays: 2400,
      reasonCodes: ['SUB_BENEFIT_LIMIT_PARTIAL', 'COPAY_APPLIED'],
      remainingSubBenefitLimit: 0,
    });
  });

  it('denies claim when sub-benefit yearly limit is exhausted', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        expenseId: 'EXP-001',
        subBenefit: 'Diagnostic Tests',
        amount: 5000,
        diagnosis: 'MRI screening',
      }),
      expense({
        expenseId: 'EXP-002',
        subBenefit: 'Diagnostic Tests',
        amount: 1000,
        diagnosis: 'Additional blood test',
      }),
    ]);

    expect(output.results[1]).toMatchObject({
      expenseId: 'EXP-002',
      eligibleAmount: 0,
      coveredAmount: 0,
      decision: 'DENIED',
      reasonCodes: ['SUB_BENEFIT_LIMIT_EXHAUSTED'],
      remainingSubBenefitLimit: 0,
    });
  });

  it('partially covers claim when annual limit remaining is less than calculated covered amount', () => {
    const policy: Policy = {
      ...basePolicy,
      benefits: [
        {
          type: 'OUTPATIENT',
          annualLimit: 1000,
          subBenefits: [
            {
              name: 'Doctor Visit',
              limitPerVisit: 3000,
              visitsPerYear: 2,
            },
          ],
        },
      ],
    };

    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(policy, [
      expense({
        amount: 3000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 3000,
      coveredAmount: 1000,
      decision: 'PARTIALLY_COVERED',
      reasonCodes: ['COPAY_APPLIED', 'ANNUAL_LIMIT_PARTIAL'],
      remainingAnnualLimit: 0,
    });
  });

  it('denies claim when annual limit is exhausted by earlier chronological claims', () => {
    const policy: Policy = {
      ...basePolicy,
      copay: {},
      benefits: [
        {
          type: 'OUTPATIENT',
          annualLimit: 1000,
          subBenefits: [
            {
              name: 'Doctor Visit',
              limitPerVisit: 3000,
              visitsPerYear: 3,
            },
          ],
        },
      ],
    };

    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(policy, [
      expense({
        expenseId: 'EXP-LATE',
        date: '2024-02-01',
        amount: 1000,
      }),
      expense({
        expenseId: 'EXP-EARLY',
        date: '2024-01-01',
        amount: 1000,
      }),
    ]);

    expect(output.results.map((result) => result.expenseId)).toEqual([
      'EXP-EARLY',
      'EXP-LATE',
    ]);

    expect(output.results[1]).toMatchObject({
      expenseId: 'EXP-LATE',
      eligibleAmount: 0,
      coveredAmount: 0,
      decision: 'DENIED',
      reasonCodes: ['ANNUAL_LIMIT_EXHAUSTED'],
      remainingAnnualLimit: 0,
    });
  });

  it('denies unknown benefit type', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        benefitType: 'WELLNESS',
        subBenefit: 'Health Checkup',
        amount: 1000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 0,
      coveredAmount: 0,
      decision: 'DENIED',
      reasonCodes: ['BENEFIT_NOT_FOUND'],
    });
  });

  it('denies unknown sub-benefit', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        subBenefit: 'Alternative Therapy',
        amount: 1000,
      }),
    ]);

    expect(output.results[0]).toMatchObject({
      eligibleAmount: 0,
      coveredAmount: 0,
      decision: 'DENIED',
      reasonCodes: ['SUB_BENEFIT_NOT_FOUND'],
    });
  });

  it('returns summary with remaining balances after all expenses are processed', () => {
    const calculator = new PolicyBenefitsCalculator();

    const output = calculator.calculate(basePolicy, [
      expense({
        expenseId: 'EXP-001',
        amount: 1000,
      }),
      expense({
        expenseId: 'EXP-002',
        subBenefit: 'Diagnostic Tests',
        amount: 3000,
      }),
    ]);

    const outpatientSummary = output.summary.find(
      (summary) => summary.benefitType === 'OUTPATIENT',
    );

    expect(outpatientSummary).toMatchObject({
      benefitType: 'OUTPATIENT',
      limitAmount: 10000,
      usedAmount: 3300,
      remainingAmount: 6700,
    });

    expect(outpatientSummary?.subBenefits).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Doctor Visit',
          usedAmount: 800,
          usedLimitAmount: 1000,
          usedVisits: 1,
          remainingVisits: 1,
        }),
        expect.objectContaining({
          name: 'Diagnostic Tests',
          usedAmount: 2500,
          usedLimitAmount: 3000,
          remainingAmount: 2000,
          usedVisits: 1,
        }),
      ]),
    );
  });
});