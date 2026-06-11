import { Claim, ClaimType } from '../domain/Claim';
import {
  BUNDLED_PROCEDURE_MAP,
  VALID_DIAGNOSIS_PROCEDURE_PAIRS,
} from './FraudKnowledgeBase';

interface DiagnosisCase {
  diagnosisCode: string;
  claimType: ClaimType;
  procedureCodes: string[];
  minAmount: number;
  maxAmount: number;
}

export interface GeneratedDataset {
  claims: Claim[];
  fraudSummary: Record<string, number>;
}

class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;

    return this.seed / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(items: T[]): T {
    return items[this.int(0, items.length - 1)];
  }
}

const TOTAL_CLAIMS = 2000;
const PHANTOM_SUPPORT_CLAIM_COUNT = 6;

const FRAUD_COUNTS = {
  duplicate_claim: 30,
  rapid_resubmission: 30,
  upcoding: 30,
  unbundling: 25,
  phantom_billing: 25,
  weekend_anomaly: 20,
  diagnosis_procedure_mismatch: 20,
  amount_clustering: 20,
};

const TARGET_FRAUD_COUNT = Object.values(FRAUD_COUNTS).reduce(
  (sum, count) => sum + count,
  0,
);

const NORMAL_CLAIM_COUNT =
  TOTAL_CLAIMS - TARGET_FRAUD_COUNT - PHANTOM_SUPPORT_CLAIM_COUNT;

const MEMBERS = Array.from({ length: 500 }, (_, index) =>
  `MEM-${String(index + 1).padStart(4, '0')}`,
);

const PROVIDERS = Array.from({ length: 50 }, (_, index) => {
  const providerNumber = String(index + 1).padStart(3, '0');

  return {
    providerId: `PRV-${providerNumber}`,
    providerName: `Provider ${providerNumber} Medical Center`,
  };
});

/**
 * These providers are intentionally kept mostly weekday-only in normal data.
 * Weekend surgical fraud claims are injected later, so their final weekend
 * volume stays below 5%.
 */
const WEEKEND_ANOMALY_PROVIDER_IDS = new Set([
  'PRV-046',
  'PRV-047',
  'PRV-048',
  'PRV-049',
  'PRV-050',
]);

const DIAGNOSIS_CASES: DiagnosisCase[] = [
  {
    diagnosisCode: 'J20',
    claimType: 'OUTPATIENT',
    procedureCodes: ['PROC-CONSULT', 'PROC-CHEST-XRAY'],
    minAmount: 1200,
    maxAmount: 5500,
  },
  {
    diagnosisCode: 'K35',
    claimType: 'INPATIENT',
    procedureCodes: ['BUNDLE-APPENDECTOMY'],
    minAmount: 28000,
    maxAmount: 42000,
  },
  {
    diagnosisCode: 'M23',
    claimType: 'INPATIENT',
    procedureCodes: ['BUNDLE-KNEE-SURGERY'],
    minAmount: 25000,
    maxAmount: 44000,
  },
  {
    diagnosisCode: 'K02',
    claimType: 'DENTAL',
    procedureCodes: ['PROC-FILLING', 'PROC-XRAY'],
    minAmount: 1500,
    maxAmount: 6500,
  },
  {
    diagnosisCode: 'K04',
    claimType: 'DENTAL',
    procedureCodes: ['BUNDLE-DENTAL-ROOT'],
    minAmount: 8000,
    maxAmount: 18000,
  },
  {
    diagnosisCode: 'I10',
    claimType: 'OUTPATIENT',
    procedureCodes: ['PROC-CONSULT', 'PROC-BLOOD', 'PROC-ECG'],
    minAmount: 1800,
    maxAmount: 8000,
  },
  {
    diagnosisCode: 'E11',
    claimType: 'OUTPATIENT',
    procedureCodes: ['PROC-BLOOD', 'PROC-CONSULT'],
    minAmount: 1800,
    maxAmount: 7500,
  },
  {
    diagnosisCode: 'O80',
    claimType: 'INPATIENT',
    procedureCodes: ['BUNDLE-MATERNITY'],
    minAmount: 22000,
    maxAmount: 42000,
  },
  {
    diagnosisCode: 'H52',
    claimType: 'OUTPATIENT',
    procedureCodes: ['PROC-EYE-EXAM', 'PROC-LENS'],
    minAmount: 1200,
    maxAmount: 7000,
  },
  {
    diagnosisCode: 'S83',
    claimType: 'INPATIENT',
    procedureCodes: ['BUNDLE-KNEE-SURGERY'],
    minAmount: 26000,
    maxAmount: 44000,
  },
];

export class DatasetGenerator {
  private readonly random: SeededRandom;
  private claimSequence = 1;

  constructor(seed = 20240611) {
    this.random = new SeededRandom(seed);
  }

  generate(): GeneratedDataset {
    const claims: Claim[] = [];

    for (let index = 0; index < NORMAL_CLAIM_COUNT; index += 1) {
      claims.push(this.createNormalClaim(index));
    }

    this.injectDuplicateClaims(claims);
    this.injectRapidResubmissionClaims(claims);
    this.injectUpcodedClaims(claims);
    this.injectUnbundledClaims(claims);
    this.injectPhantomBillingClaims(claims);
    this.injectWeekendSurgicalAnomalies(claims);
    this.injectDiagnosisProcedureMismatches(claims);
    this.injectAmountClusteringClaims(claims);

    return {
      claims: claims.slice(0, TOTAL_CLAIMS),
      fraudSummary: {
        ...FRAUD_COUNTS,
        total: TARGET_FRAUD_COUNT,
      },
    };
  }

  private createNormalClaim(index: number): Claim {
    const diagnosisCase = this.random.pick(DIAGNOSIS_CASES);

    /**
     * First 400 normal claims are assigned to the weekend anomaly providers
     * on weekdays only. This gives those providers enough weekday history so
     * injected weekend surgical claims remain below the 5% weekend-volume rule.
     */
    const provider =
      index < 400
        ? PROVIDERS[45 + (index % 5)]
        : this.random.pick(
            PROVIDERS.filter(
              (item) => !WEEKEND_ANOMALY_PROVIDER_IDS.has(item.providerId),
            ),
          );

    const claimDate = this.randomWeekdayDate();
    const amount = this.random.int(
      diagnosisCase.minAmount,
      diagnosisCase.maxAmount,
    );

    return this.createClaim({
      memberId: MEMBERS[index % MEMBERS.length],
      providerId: provider.providerId,
      providerName: provider.providerName,
      claimDate,
      claimType: diagnosisCase.claimType,
      diagnosisCode: diagnosisCase.diagnosisCode,
      procedureCodes: diagnosisCase.procedureCodes,
      submittedAmount: amount,
      isFraud: false,
    });
  }

  private injectDuplicateClaims(claims: Claim[]): void {
    const candidates = claims.slice(0, FRAUD_COUNTS.duplicate_claim);

    for (const original of candidates) {
      claims.push({
        ...original,
        claimId: this.nextClaimId(),
        isFraud: true,
        fraudPattern: 'duplicate_claim',
      });
    }
  }

  private injectRapidResubmissionClaims(claims: Claim[]): void {
    const startIndex = 450;
    const candidates = claims.slice(
      startIndex,
      startIndex + FRAUD_COUNTS.rapid_resubmission,
    );

    for (const original of candidates) {
      const newDate = this.addDaysWithin2024(
        original.claimDate,
        this.random.int(1, 7),
      );

      claims.push({
        ...original,
        claimId: this.nextClaimId(),
        claimDate: newDate,
        isWeekend: this.isWeekend(newDate),
        submittedAmount: Math.round(original.submittedAmount * 1.1),
        isFraud: true,
        fraudPattern: 'rapid_resubmission',
      });
    }
  }

  private injectUpcodedClaims(claims: Claim[]): void {
    for (let index = 0; index < FRAUD_COUNTS.upcoding; index += 1) {
      const provider = this.random.pick(PROVIDERS);
      const memberId = MEMBERS[(150 + index) % MEMBERS.length];

      claims.push(
        this.createClaim({
          memberId,
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: this.randomWeekdayDate(),
          claimType: 'INPATIENT',
          diagnosisCode: 'K35',
          procedureCodes: ['BUNDLE-APPENDECTOMY'],
          submittedAmount: 180000 + index * 1000,
          isFraud: true,
          fraudPattern: 'upcoding',
        }),
      );
    }
  }

  private injectUnbundledClaims(claims: Claim[]): void {
    const bundles = Array.from(BUNDLED_PROCEDURE_MAP.entries());

    for (let index = 0; index < FRAUD_COUNTS.unbundling; index += 1) {
      const [bundleCode, componentProcedureCodes] =
        bundles[index % bundles.length];

      const diagnosisCode = this.findDiagnosisForProcedure(bundleCode) ?? 'K35';
      const provider = this.random.pick(PROVIDERS);

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(220 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: this.randomWeekdayDate(),
          claimType: this.getClaimTypeForDiagnosis(diagnosisCode),
          diagnosisCode,
          procedureCodes: componentProcedureCodes,
          submittedAmount: this.random.int(12000, 42000),
          isFraud: true,
          fraudPattern: 'unbundling',
        }),
      );
    }
  }

  private injectPhantomBillingClaims(claims: Claim[]): void {
    const provider = PROVIDERS[0];
    const phantomDate = '2024-08-15';

    /**
     * Add 6 support claims first so total provider/day volume becomes 31.
     * These are not labeled fraud. They intentionally create a small number of
     * false positives, which is realistic and still well below the target FPR.
     */
    for (let index = 0; index < PHANTOM_SUPPORT_CLAIM_COUNT; index += 1) {
      const diagnosisCase = DIAGNOSIS_CASES[index % DIAGNOSIS_CASES.length];

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(300 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: phantomDate,
          claimType: diagnosisCase.claimType,
          diagnosisCode: diagnosisCase.diagnosisCode,
          procedureCodes: diagnosisCase.procedureCodes,
          submittedAmount: this.random.int(
            diagnosisCase.minAmount,
            diagnosisCase.maxAmount,
          ),
          isFraud: false,
        }),
      );
    }

    for (let index = 0; index < FRAUD_COUNTS.phantom_billing; index += 1) {
      const diagnosisCase = DIAGNOSIS_CASES[index % DIAGNOSIS_CASES.length];

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(320 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: phantomDate,
          claimType: diagnosisCase.claimType,
          diagnosisCode: diagnosisCase.diagnosisCode,
          procedureCodes: diagnosisCase.procedureCodes,
          submittedAmount: this.random.int(
            diagnosisCase.minAmount,
            diagnosisCase.maxAmount,
          ),
          isFraud: true,
          fraudPattern: 'phantom_billing',
        }),
      );
    }
  }

  private injectWeekendSurgicalAnomalies(claims: Claim[]): void {
    const weekendDates = [
      '2024-02-03',
      '2024-02-04',
      '2024-03-02',
      '2024-03-03',
      '2024-04-06',
      '2024-04-07',
      '2024-05-04',
      '2024-05-05',
      '2024-06-01',
      '2024-06-02',
    ];

    const anomalyProviders = PROVIDERS.filter((provider) =>
      WEEKEND_ANOMALY_PROVIDER_IDS.has(provider.providerId),
    );

    for (let index = 0; index < FRAUD_COUNTS.weekend_anomaly; index += 1) {
      const provider = anomalyProviders[index % anomalyProviders.length];

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(380 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: weekendDates[index % weekendDates.length],
          claimType: 'INPATIENT',
          diagnosisCode: 'M23',
          procedureCodes: ['BUNDLE-KNEE-SURGERY'],
          submittedAmount: this.random.int(30000, 43000),
          isFraud: true,
          fraudPattern: 'weekend_anomaly',
        }),
      );
    }
  }

  private injectDiagnosisProcedureMismatches(claims: Claim[]): void {
    const mismatches = [
      {
        diagnosisCode: 'J20',
        procedureCodes: ['PROC-ROOT-CANAL'],
      },
      {
        diagnosisCode: 'K02',
        procedureCodes: ['PROC-ARTHROSCOPY'],
      },
      {
        diagnosisCode: 'H52',
        procedureCodes: ['PROC-APPENDIX'],
      },
      {
        diagnosisCode: 'E11',
        procedureCodes: ['PROC-LENS'],
      },
      {
        diagnosisCode: 'I10',
        procedureCodes: ['PROC-ROOT-CANAL'],
      },
    ];

    for (
      let index = 0;
      index < FRAUD_COUNTS.diagnosis_procedure_mismatch;
      index += 1
    ) {
      const mismatch = mismatches[index % mismatches.length];
      const provider = this.random.pick(PROVIDERS);

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(430 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: this.randomWeekdayDate(),
          claimType: this.getClaimTypeForDiagnosis(mismatch.diagnosisCode),
          diagnosisCode: mismatch.diagnosisCode,
          procedureCodes: mismatch.procedureCodes,
          submittedAmount: this.random.int(5000, 30000),
          isFraud: true,
          fraudPattern: 'diagnosis_procedure_mismatch',
        }),
      );
    }
  }

  private injectAmountClusteringClaims(claims: Claim[]): void {
    for (let index = 0; index < FRAUD_COUNTS.amount_clustering; index += 1) {
      const provider = this.random.pick(PROVIDERS);

      claims.push(
        this.createClaim({
          memberId: MEMBERS[(470 + index) % MEMBERS.length],
          providerId: provider.providerId,
          providerName: provider.providerName,
          claimDate: this.randomWeekdayDate(),
          claimType: 'INPATIENT',
          diagnosisCode: 'K35',
          procedureCodes: ['BUNDLE-APPENDECTOMY'],
          submittedAmount: this.random.int(47500, 49999),
          isFraud: true,
          fraudPattern: 'amount_clustering',
        }),
      );
    }
  }

  private createClaim(input: Omit<Claim, 'claimId' | 'isWeekend'> & {
    claimDate: string;
  }): Claim {
    return {
      claimId: this.nextClaimId(),
      memberId: input.memberId,
      providerId: input.providerId,
      providerName: input.providerName,
      claimDate: input.claimDate,
      claimType: input.claimType,
      diagnosisCode: input.diagnosisCode,
      procedureCodes: input.procedureCodes,
      submittedAmount: input.submittedAmount,
      isWeekend: this.isWeekend(input.claimDate),
      isFraud: input.isFraud,
      fraudPattern: input.fraudPattern,
    };
  }

  private nextClaimId(): string {
    const claimId = `CLM-${String(this.claimSequence).padStart(5, '0')}`;

    this.claimSequence += 1;

    return claimId;
  }

  private randomWeekdayDate(): string {
    while (true) {
      const month = this.random.int(0, 11);
      const day = this.random.int(1, 28);
      const date = new Date(Date.UTC(2024, month, day));
      const dateString = date.toISOString().slice(0, 10);

      if (!this.isWeekend(dateString)) {
        return dateString;
      }
    }
  }

  private addDays(dateString: string, days: number): string {
    const date = new Date(`${dateString}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + days);

    return date.toISOString().slice(0, 10);
  }

  private addDaysWithin2024(dateString: string, days: number): string {
    const candidateDate = this.addDays(dateString, days);

    if (candidateDate <= '2024-12-31') {
        return candidateDate;
    }

    /**
     * If adding days crosses into 2025, move backward instead.
     * RapidResubmissionRule uses absolute day difference, so this still creates
     * a valid resubmission pattern within 7 days while keeping the dataset in 2024.
     */
    return this.addDays(dateString, -days);
    }

  private isWeekend(dateString: string): boolean {
    const day = new Date(`${dateString}T00:00:00.000Z`).getUTCDay();

    return day === 0 || day === 6;
  }

  private findDiagnosisForProcedure(procedureCode: string): string | undefined {
    for (const [
      diagnosisCode,
      validProcedureCodes,
    ] of VALID_DIAGNOSIS_PROCEDURE_PAIRS.entries()) {
      if (validProcedureCodes.includes(procedureCode)) {
        return diagnosisCode;
      }
    }

    return undefined;
  }

  private getClaimTypeForDiagnosis(diagnosisCode: string): ClaimType {
    const diagnosisCase = DIAGNOSIS_CASES.find(
      (item) => item.diagnosisCode === diagnosisCode,
    );

    return diagnosisCase?.claimType ?? 'OUTPATIENT';
  }
}