import { FraudFlag } from './FraudFlag';

export interface FraudResult {
  claimId: string;
  riskScore: number;
  flags: FraudFlag[];
}