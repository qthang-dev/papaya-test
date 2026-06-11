import { describe, expect, it } from 'vitest';

import { Claim } from '../domain/Claim';
import { FraudResult } from '../domain/FraudResult';

import { FraudScoringEngine } from '../engine/FraudScoringEngine';

import {
  BUNDLED_PROCEDURE_MAP,
  VALID_DIAGNOSIS_PROCEDURE_PAIRS,
} from '../services/FraudKnowledgeBase';
import { ClaimAnalytics } from '../services/ClaimAnalytics';
import { DatasetGenerator } from '../services/DatasetGenerator';
import { MetricsCalculator } from '../services/MetricsCalculator';

import {
  AmountClusteringRule,
  DiagnosisProcedureMismatchRule,
  DuplicateClaimRule,
  PhantomBillingRule,
  RapidResubmissionRule,
  UnbundlingRule,
  UpcodingRule,
  WeekendAnomalyRule,
} from '../rules';

function claim(overrides: Partial<Claim> = {}): Claim {
  return {
    claimId: 'CLM-TEST',
    memberId: 'MEM-0001',
    providerId: 'PRV-001',
    providerName: 'Provider 001 Medical Center',
    claimDate: '2024-01-02',
    claimType: 'OUTPATIENT',
    diagnosisCode: 'J20',
    procedureCodes: ['PROC-CONSULT'],
    submittedAmount: 1000,
    isWeekend: false,
    isFraud: false,
    ...overrides,
  };
}

function buildContext(claims: Claim[]) {
  return ClaimAnalytics.buildContext(
    claims,
    BUNDLED_PROCEDURE_MAP,
    VALID_DIAGNOSIS_PROCEDURE_PAIRS,
  );
}

describe('Challenge 10 fraud detection rules', () => {
  it('flags duplicate claims with same member, provider, date, and diagnosis', () => {
    const claims = [
      claim({
        claimId: 'CLM-001',
      }),
      claim({
        claimId: 'CLM-002',
      }),
    ];

    const context = buildContext(claims);
    const flag = new DuplicateClaimRule().evaluate(claims[0], context);

    expect(flag).toMatchObject({
      rule: 'duplicate_claim',
      severity: 5,
    });
    expect(flag?.evidence).toContain('Matching claim(s): CLM-002');
  });

  it('does not flag duplicate rule when claim key is unique', () => {
    const claims = [
      claim({
        claimId: 'CLM-001',
      }),
      claim({
        claimId: 'CLM-002',
        memberId: 'MEM-0002',
      }),
    ];

    const context = buildContext(claims);
    const flag = new DuplicateClaimRule().evaluate(claims[0], context);

    expect(flag).toBeUndefined();
  });

  it('flags rapid re-submission within 7 days for same member and diagnosis', () => {
    const claims = [
      claim({
        claimId: 'CLM-001',
        claimDate: '2024-01-01',
      }),
      claim({
        claimId: 'CLM-002',
        claimDate: '2024-01-07',
      }),
    ];

    const context = buildContext(claims);
    const flag = new RapidResubmissionRule().evaluate(claims[1], context);

    expect(flag).toMatchObject({
      rule: 'rapid_resubmission',
      severity: 3,
    });
    expect(flag?.evidence).toContain('6.0 day(s)');
  });

  it('does not flag rapid re-submission after more than 7 days', () => {
    const claims = [
      claim({
        claimId: 'CLM-001',
        claimDate: '2024-01-01',
      }),
      claim({
        claimId: 'CLM-002',
        claimDate: '2024-01-10',
      }),
    ];

    const context = buildContext(claims);
    const flag = new RapidResubmissionRule().evaluate(claims[1], context);

    expect(flag).toBeUndefined();
  });

  it('flags upcoding when submitted amount is more than 2 standard deviations above procedure mean', () => {
    const normalClaims = Array.from({ length: 10 }, (_, index) =>
      claim({
        claimId: `CLM-NORMAL-${index}`,
        procedureCodes: ['PROC-CONSULT'],
        submittedAmount: 1000 + index * 50,
      }),
    );

    const suspiciousClaim = claim({
      claimId: 'CLM-UPCODED',
      procedureCodes: ['PROC-CONSULT'],
      submittedAmount: 5000,
      isFraud: true,
      fraudPattern: 'upcoding',
    });

    const context = buildContext([...normalClaims, suspiciousClaim]);
    const flag = new UpcodingRule().evaluate(suspiciousClaim, context);

    expect(flag).toMatchObject({
      rule: 'upcoding',
      severity: 4,
    });
    expect(flag?.evidence).toContain('standard deviations above the mean');
  });

  it('does not flag upcoding when there is not enough statistical sample size', () => {
    const claims = [
      claim({
        claimId: 'CLM-001',
        submittedAmount: 1000,
      }),
      claim({
        claimId: 'CLM-002',
        submittedAmount: 5000,
      }),
    ];

    const context = buildContext(claims);
    const flag = new UpcodingRule().evaluate(claims[1], context);

    expect(flag).toBeUndefined();
  });

  it('flags unbundling when individual procedures should be billed as a bundle', () => {
    const suspiciousClaim = claim({
      claimId: 'CLM-UNBUNDLED',
      diagnosisCode: 'K35',
      claimType: 'INPATIENT',
      procedureCodes: [
        'PROC-ANESTHESIA',
        'PROC-INCISION',
        'PROC-APPENDIX',
      ],
      submittedAmount: 35000,
      isFraud: true,
      fraudPattern: 'unbundling',
    });

    const context = buildContext([suspiciousClaim]);
    const flag = new UnbundlingRule().evaluate(suspiciousClaim, context);

    expect(flag).toMatchObject({
      rule: 'unbundling',
      severity: 3,
    });
    expect(flag?.evidence).toContain('BUNDLE-APPENDECTOMY');
  });

  it('does not flag unbundling when bundled procedure code is used', () => {
    const normalClaim = claim({
      claimId: 'CLM-BUNDLED',
      diagnosisCode: 'K35',
      claimType: 'INPATIENT',
      procedureCodes: ['BUNDLE-APPENDECTOMY'],
      submittedAmount: 35000,
    });

    const context = buildContext([normalClaim]);
    const flag = new UnbundlingRule().evaluate(normalClaim, context);

    expect(flag).toBeUndefined();
  });

  it('flags phantom billing when provider submits more than 30 claims in one day', () => {
    const claims = Array.from({ length: 31 }, (_, index) =>
      claim({
        claimId: `CLM-PHANTOM-${index}`,
        providerId: 'PRV-999',
        claimDate: '2024-08-15',
      }),
    );

    const context = buildContext(claims);
    const flag = new PhantomBillingRule().evaluate(claims[0], context);

    expect(flag).toMatchObject({
      rule: 'phantom_billing',
      severity: 5,
    });
    expect(flag?.evidence).toContain('31 claims');
  });

  it('does not flag phantom billing when provider has 30 or fewer claims in one day', () => {
    const claims = Array.from({ length: 30 }, (_, index) =>
      claim({
        claimId: `CLM-NORMAL-${index}`,
        providerId: 'PRV-999',
        claimDate: '2024-08-15',
      }),
    );

    const context = buildContext(claims);
    const flag = new PhantomBillingRule().evaluate(claims[0], context);

    expect(flag).toBeUndefined();
  });

  it('flags weekend surgical anomaly for low-weekend-volume provider', () => {
    const weekdayHistory = Array.from({ length: 50 }, (_, index) =>
      claim({
        claimId: `CLM-WEEKDAY-${index}`,
        providerId: 'PRV-010',
        claimDate: '2024-01-02',
        isWeekend: false,
      }),
    );

    const suspiciousClaim = claim({
      claimId: 'CLM-WEEKEND-SURGERY',
      providerId: 'PRV-010',
      claimDate: '2024-02-03',
      claimType: 'INPATIENT',
      diagnosisCode: 'M23',
      procedureCodes: ['BUNDLE-KNEE-SURGERY'],
      submittedAmount: 42000,
      isWeekend: true,
      isFraud: true,
      fraudPattern: 'weekend_anomaly',
    });

    const context = buildContext([...weekdayHistory, suspiciousClaim]);
    const flag = new WeekendAnomalyRule().evaluate(suspiciousClaim, context);

    expect(flag).toMatchObject({
      rule: 'weekend_anomaly',
      severity: 3,
    });
    expect(flag?.evidence).toContain('Weekend surgical anomaly');
  });

  it('does not flag weekend anomaly for non-surgical weekend claim', () => {
    const weekendClaim = claim({
      claimId: 'CLM-WEEKEND-CONSULT',
      claimDate: '2024-02-03',
      isWeekend: true,
      procedureCodes: ['PROC-CONSULT'],
    });

    const context = buildContext([weekendClaim]);
    const flag = new WeekendAnomalyRule().evaluate(weekendClaim, context);

    expect(flag).toBeUndefined();
  });

  it('flags diagnosis-procedure mismatch', () => {
    const suspiciousClaim = claim({
      claimId: 'CLM-MISMATCH',
      diagnosisCode: 'J20',
      procedureCodes: ['PROC-ROOT-CANAL'],
      submittedAmount: 9000,
      isFraud: true,
      fraudPattern: 'diagnosis_procedure_mismatch',
    });

    const context = buildContext([suspiciousClaim]);
    const flag = new DiagnosisProcedureMismatchRule().evaluate(
      suspiciousClaim,
      context,
    );

    expect(flag).toMatchObject({
      rule: 'diagnosis_procedure_mismatch',
      severity: 4,
    });
    expect(flag?.evidence).toContain('Diagnosis-procedure mismatch');
  });

  it('does not flag diagnosis-procedure mismatch for valid mapping', () => {
    const normalClaim = claim({
      claimId: 'CLM-VALID-MAPPING',
      diagnosisCode: 'J20',
      procedureCodes: ['PROC-CONSULT', 'PROC-CHEST-XRAY'],
    });

    const context = buildContext([normalClaim]);
    const flag = new DiagnosisProcedureMismatchRule().evaluate(
      normalClaim,
      context,
    );

    expect(flag).toBeUndefined();
  });

  it('flags amount clustering between 47,500 and 49,999', () => {
    const suspiciousClaim = claim({
      claimId: 'CLM-CLUSTERED',
      diagnosisCode: 'K35',
      claimType: 'INPATIENT',
      procedureCodes: ['BUNDLE-APPENDECTOMY'],
      submittedAmount: 49500,
      isFraud: true,
      fraudPattern: 'amount_clustering',
    });

    const flag = new AmountClusteringRule().evaluate(
      suspiciousClaim,
      buildContext([suspiciousClaim]),
    );

    expect(flag).toMatchObject({
      rule: 'amount_clustering',
      severity: 2,
    });
    expect(flag?.evidence).toContain('auto-approval threshold');
  });

  it('does not flag amount clustering at or above 50,000', () => {
    const normalClaim = claim({
      claimId: 'CLM-NOT-CLUSTERED',
      submittedAmount: 50000,
    });

    const flag = new AmountClusteringRule().evaluate(
      normalClaim,
      buildContext([normalClaim]),
    );

    expect(flag).toBeUndefined();
  });
});

describe('Challenge 10 fraud scoring engine', () => {
  it('assigns higher risk score to stronger fraud signals', () => {
    const duplicateClaimA = claim({
      claimId: 'CLM-DUP-A',
      memberId: 'MEM-1000',
      providerId: 'PRV-100',
      claimDate: '2024-05-01',
      diagnosisCode: 'J20',
      procedureCodes: ['PROC-CONSULT'],
      submittedAmount: 2000,
    });

    const duplicateClaimB = claim({
      claimId: 'CLM-DUP-B',
      memberId: 'MEM-1000',
      providerId: 'PRV-100',
      claimDate: '2024-05-01',
      diagnosisCode: 'J20',
      procedureCodes: ['PROC-CONSULT'],
      submittedAmount: 2000,
      isFraud: true,
      fraudPattern: 'duplicate_claim',
    });

    const amountClusterClaim = claim({
      claimId: 'CLM-CLUSTER',
      memberId: 'MEM-2000',
      diagnosisCode: 'K35',
      claimType: 'INPATIENT',
      procedureCodes: ['BUNDLE-APPENDECTOMY'],
      submittedAmount: 49000,
      isFraud: true,
      fraudPattern: 'amount_clustering',
    });

    const engine = new FraudScoringEngine();
    const results = engine.scoreClaims([
      amountClusterClaim,
      duplicateClaimA,
      duplicateClaimB,
    ]);

    expect(results[0].riskScore).toBeGreaterThanOrEqual(
      results[2].riskScore,
    );

    expect(results[0].riskScore).toBeGreaterThan(0);
    expect(results).toEqual(
      [...results].sort((a, b) => {
        if (b.riskScore !== a.riskScore) {
          return b.riskScore - a.riskScore;
        }

        return a.claimId.localeCompare(b.claimId);
      }),
    );
  });

  it('returns zero risk score and no flags for clean claim', () => {
    const engine = new FraudScoringEngine();

    const results = engine.scoreClaims([
      claim({
        claimId: 'CLM-CLEAN',
        diagnosisCode: 'J20',
        procedureCodes: ['PROC-CONSULT'],
        submittedAmount: 1200,
      }),
    ]);

    expect(results[0]).toMatchObject({
      claimId: 'CLM-CLEAN',
      riskScore: 0,
      flags: [],
    });
  });
});

describe('Challenge 10 dataset generator', () => {
  it('generates exactly 2,000 claims with 200 known fraudulent claims', () => {
    const { claims, fraudSummary } = new DatasetGenerator().generate();

    expect(claims).toHaveLength(2000);
    expect(fraudSummary.total).toBe(200);

    const actualFraudCount = claims.filter((item) => item.isFraud).length;
    expect(actualFraudCount).toBe(200);
  });

  it('generates approximately 500 members and 50 providers', () => {
    const { claims } = new DatasetGenerator().generate();

    const uniqueMembers = new Set(claims.map((item) => item.memberId));
    const uniqueProviders = new Set(claims.map((item) => item.providerId));

    expect(uniqueMembers.size).toBe(500);
    expect(uniqueProviders.size).toBeGreaterThanOrEqual(45);
  });

  it('generates claims only within 2024', () => {
    const { claims } = new DatasetGenerator().generate();

    expect(
      claims.every((item) => {
        return item.claimDate >= '2024-01-01' && item.claimDate <= '2024-12-31';
      }),
    ).toBe(true);
  });

  it('embeds all required fraud pattern counts', () => {
    const { claims } = new DatasetGenerator().generate();

    const fraudPatternCounts = claims
      .filter((item) => item.isFraud)
      .reduce<Record<string, number>>((accumulator, item) => {
        const pattern = item.fraudPattern ?? 'unknown';
        accumulator[pattern] = (accumulator[pattern] ?? 0) + 1;

        return accumulator;
      }, {});

    expect(fraudPatternCounts).toMatchObject({
      duplicate_claim: 30,
      rapid_resubmission: 30,
      upcoding: 30,
      unbundling: 25,
      phantom_billing: 25,
      weekend_anomaly: 20,
      diagnosis_procedure_mismatch: 20,
      amount_clustering: 20,
    });
  });
});

describe('Challenge 10 metrics calculator', () => {
  it('calculates precision, recall, and false positive rate', () => {
    const claims: Claim[] = [
      claim({
        claimId: 'CLM-TP',
        isFraud: true,
      }),
      claim({
        claimId: 'CLM-FP',
        isFraud: false,
      }),
      claim({
        claimId: 'CLM-TN',
        isFraud: false,
      }),
      claim({
        claimId: 'CLM-FN',
        isFraud: true,
      }),
    ];

    const results: FraudResult[] = [
      {
        claimId: 'CLM-TP',
        riskScore: 80,
        flags: [],
      },
      {
        claimId: 'CLM-FP',
        riskScore: 80,
        flags: [],
      },
      {
        claimId: 'CLM-TN',
        riskScore: 0,
        flags: [],
      },
      {
        claimId: 'CLM-FN',
        riskScore: 0,
        flags: [],
      },
    ];

    const metrics = MetricsCalculator.calculate(claims, results, 40, 10);

    expect(metrics).toMatchObject({
      totalClaims: 4,
      actualFraudCount: 2,
      predictedFraudCount: 2,
      truePositive: 1,
      falsePositive: 1,
      trueNegative: 1,
      falseNegative: 1,
      precision: 0.5,
      recall: 0.5,
      falsePositiveRate: 0.5,
      threshold: 40,
      processingTimeMs: 10,
    });
  });

  it('meets challenge recall and false positive rate targets on generated dataset', () => {
    const { claims } = new DatasetGenerator().generate();
    const engine = new FraudScoringEngine();

    const startedAt = performance.now();
    const results = engine.scoreClaims(claims);
    const processingTimeMs = Math.round(performance.now() - startedAt);

    const metrics = MetricsCalculator.calculate(
      claims,
      results,
      35,
      processingTimeMs,
    );

    expect(metrics.recall).toBeGreaterThanOrEqual(0.7);
    expect(metrics.falsePositiveRate).toBeLessThanOrEqual(0.2);
    expect(metrics.processingTimeMs).toBeLessThan(30000);
    expect(metrics.meetsRecallTarget).toBe(true);
    expect(metrics.meetsFalsePositiveRateTarget).toBe(true);
  });
});