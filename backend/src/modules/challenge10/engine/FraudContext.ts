import { Claim } from '../domain/Claim';

export interface ProcedureStats {
  mean: number;
  standardDeviation: number;
  sampleSize: number;
}

export interface FraudContext {
  claims: Claim[];

  duplicateClaimKeys: Map<string, Claim[]>;

  memberDiagnosisClaims: Map<string, Claim[]>;

  procedureAmountStats: Map<string, ProcedureStats>;

  providerDailyClaims: Map<string, Claim[]>;

  providerWeekendRatios: Map<string, number>;

  bundledProcedureMap: Map<string, string[]>;

  validDiagnosisProcedurePairs: Map<string, string[]>;
}