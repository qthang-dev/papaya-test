export type ClaimType = 'OUTPATIENT' | 'INPATIENT' | 'DENTAL';

export interface Claim {
  claimId: string;
  memberId: string;
  providerId: string;
  providerName: string;
  claimDate: string;
  claimType: ClaimType;
  diagnosisCode: string;
  procedureCodes: string[];
  submittedAmount: number;
  isWeekend: boolean;

  /**
   * Ground truth label for metrics calculation.
   * This is included in our generated dataset so precision/recall can be measured.
   */
  isFraud: boolean;

  /**
   * Used only for explaining which fraud pattern was intentionally embedded.
   */
  fraudPattern?: string;
}