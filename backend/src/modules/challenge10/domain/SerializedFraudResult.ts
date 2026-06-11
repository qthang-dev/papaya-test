import { FraudFlag } from './FraudFlag';
import { FraudResult } from './FraudResult';

export interface SerializedFraudResult {
  claim_id: string;
  risk_score: number;
  flags: FraudFlag[];
}

export function serializeFraudResult(
  result: FraudResult,
): SerializedFraudResult {
  return {
    claim_id: result.claimId,
    risk_score: result.riskScore,
    flags: result.flags,
  };
}