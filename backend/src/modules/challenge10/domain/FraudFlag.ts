export type FraudRuleName =
  | 'duplicate_claim'
  | 'rapid_resubmission'
  | 'upcoding'
  | 'unbundling'
  | 'phantom_billing'
  | 'weekend_anomaly'
  | 'diagnosis_procedure_mismatch'
  | 'amount_clustering';

export interface FraudFlag {
  rule: FraudRuleName;

  /**
   * Severity from 1 to 5.
   */
  severity: number;

  /**
   * Specific, actionable explanation.
   */
  evidence: string;
}