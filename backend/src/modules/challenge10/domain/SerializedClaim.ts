import { Claim } from './Claim';

export interface SerializedClaim {
  claim_id: string;
  member_id: string;
  provider_id: string;
  provider_name: string;
  claim_date: string;
  claim_type: string;
  diagnosis_code: string;
  procedure_codes: string[];
  submitted_amount: number;
  is_weekend: boolean;

  /**
   * Ground truth used for metrics.
   */
  is_fraud: boolean;

  /**
   * Embedded fraud pattern for audit/debugging.
   */
  fraud_pattern?: string;
}

export function serializeClaim(claim: Claim): SerializedClaim {
  return {
    claim_id: claim.claimId,
    member_id: claim.memberId,
    provider_id: claim.providerId,
    provider_name: claim.providerName,
    claim_date: claim.claimDate,
    claim_type: claim.claimType,
    diagnosis_code: claim.diagnosisCode,
    procedure_codes: claim.procedureCodes,
    submitted_amount: claim.submittedAmount,
    is_weekend: claim.isWeekend,
    is_fraud: claim.isFraud,
    fraud_pattern: claim.fraudPattern,
  };
}