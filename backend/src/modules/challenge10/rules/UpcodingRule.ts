import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

export class UpcodingRule implements FraudRule {
  readonly name = 'upcoding' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    let highestZScore = 0;
    let suspiciousProcedureCode: string | undefined;
    let suspiciousMean = 0;
    let suspiciousStandardDeviation = 0;

    for (const procedureCode of claim.procedureCodes) {
      const stats = context.procedureAmountStats.get(procedureCode);

      if (!stats || stats.sampleSize < 5 || stats.standardDeviation === 0) {
        continue;
      }

      const zScore =
        (claim.submittedAmount - stats.mean) / stats.standardDeviation;

      if (zScore > highestZScore) {
        highestZScore = zScore;
        suspiciousProcedureCode = procedureCode;
        suspiciousMean = stats.mean;
        suspiciousStandardDeviation = stats.standardDeviation;
      }
    }

    if (!suspiciousProcedureCode || highestZScore <= 2) {
      return undefined;
    }

    return {
      rule: this.name,
      severity: 4,
      evidence:
        `Submitted amount ${claim.submittedAmount} for procedure ${suspiciousProcedureCode} ` +
        `is ${highestZScore.toFixed(2)} standard deviations above the mean of ${Math.round(
          suspiciousMean,
        )}. Standard deviation: ${Math.round(suspiciousStandardDeviation)}.`,
    };
  }
}