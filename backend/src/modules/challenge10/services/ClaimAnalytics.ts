import { Claim } from '../domain/Claim';
import { FraudContext, ProcedureStats } from '../engine/FraudContext';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class ClaimAnalytics {
  static buildContext(
    claims: Claim[],
    bundledProcedureMap: Map<string, string[]>,
    validDiagnosisProcedurePairs: Map<string, string[]>,
  ): FraudContext {
    return {
      claims,
      duplicateClaimKeys: this.buildDuplicateClaimKeys(claims),
      memberDiagnosisClaims: this.buildMemberDiagnosisClaims(claims),
      procedureAmountStats: this.buildProcedureAmountStats(claims),
      providerDailyClaims: this.buildProviderDailyClaims(claims),
      providerWeekendRatios: this.buildProviderWeekendRatios(claims),
      bundledProcedureMap,
      validDiagnosisProcedurePairs,
    };
  }

  static daysBetween(dateA: string, dateB: string): number {
    const a = new Date(dateA).getTime();
    const b = new Date(dateB).getTime();

    return Math.abs(a - b) / MS_PER_DAY;
  }

  private static buildDuplicateClaimKeys(claims: Claim[]): Map<string, Claim[]> {
    const map = new Map<string, Claim[]>();

    for (const claim of claims) {
      const key = [
        claim.memberId,
        claim.providerId,
        claim.claimDate,
        claim.diagnosisCode,
      ].join('|');

      const existing = map.get(key) ?? [];
      existing.push(claim);
      map.set(key, existing);
    }

    return map;
  }

  private static buildMemberDiagnosisClaims(claims: Claim[]): Map<string, Claim[]> {
    const map = new Map<string, Claim[]>();

    for (const claim of claims) {
      const key = `${claim.memberId}|${claim.diagnosisCode}`;
      const existing = map.get(key) ?? [];
      existing.push(claim);
      map.set(key, existing);
    }

    return map;
  }

  private static buildProcedureAmountStats(
    claims: Claim[],
  ): Map<string, ProcedureStats> {
    const amountsByProcedure = new Map<string, number[]>();

    for (const claim of claims) {
      for (const procedureCode of claim.procedureCodes) {
        const amounts = amountsByProcedure.get(procedureCode) ?? [];
        amounts.push(claim.submittedAmount);
        amountsByProcedure.set(procedureCode, amounts);
      }
    }

    const stats = new Map<string, ProcedureStats>();

    for (const [procedureCode, amounts] of amountsByProcedure.entries()) {
      const mean =
        amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;

      const variance =
        amounts.reduce((sum, amount) => {
          return sum + Math.pow(amount - mean, 2);
        }, 0) / amounts.length;

      const standardDeviation = Math.sqrt(variance);

      stats.set(procedureCode, {
        mean,
        standardDeviation,
        sampleSize: amounts.length,
      });
    }

    return stats;
  }

  private static buildProviderDailyClaims(claims: Claim[]): Map<string, Claim[]> {
    const map = new Map<string, Claim[]>();

    for (const claim of claims) {
      const key = `${claim.providerId}|${claim.claimDate}`;
      const existing = map.get(key) ?? [];
      existing.push(claim);
      map.set(key, existing);
    }

    return map;
  }

  private static buildProviderWeekendRatios(claims: Claim[]): Map<string, number> {
    const providerClaims = new Map<string, Claim[]>();

    for (const claim of claims) {
      const existing = providerClaims.get(claim.providerId) ?? [];
      existing.push(claim);
      providerClaims.set(claim.providerId, existing);
    }

    const ratios = new Map<string, number>();

    for (const [providerId, items] of providerClaims.entries()) {
      const weekendCount = items.filter((claim) => claim.isWeekend).length;
      ratios.set(providerId, weekendCount / items.length);
    }

    return ratios;
  }
}