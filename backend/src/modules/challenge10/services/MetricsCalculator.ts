import { Claim } from '../domain/Claim';
import { FraudResult } from '../domain/FraudResult';
import { MetricsReport } from '../domain/MetricsReport';

export class MetricsCalculator {
  static calculate(
    claims: Claim[],
    results: FraudResult[],
    threshold: number,
    processingTimeMs: number,
  ): MetricsReport {
    const claimById = new Map(claims.map((claim) => [claim.claimId, claim]));

    let truePositive = 0;
    let falsePositive = 0;
    let trueNegative = 0;
    let falseNegative = 0;

    for (const result of results) {
      const claim = claimById.get(result.claimId);

      if (!claim) {
        continue;
      }

      const actualFraud = claim.isFraud;
      const predictedFraud = result.riskScore >= threshold;

      if (actualFraud && predictedFraud) {
        truePositive += 1;
      } else if (!actualFraud && predictedFraud) {
        falsePositive += 1;
      } else if (!actualFraud && !predictedFraud) {
        trueNegative += 1;
      } else if (actualFraud && !predictedFraud) {
        falseNegative += 1;
      }
    }

    const precision = this.safeDivide(truePositive, truePositive + falsePositive);
    const recall = this.safeDivide(truePositive, truePositive + falseNegative);
    const falsePositiveRate = this.safeDivide(
      falsePositive,
      falsePositive + trueNegative,
    );

    const actualFraudCount = claims.filter((claim) => claim.isFraud).length;
    const predictedFraudCount = results.filter(
      (result) => result.riskScore >= threshold,
    ).length;

    return {
      totalClaims: claims.length,
      actualFraudCount,
      predictedFraudCount,

      truePositive,
      falsePositive,
      trueNegative,
      falseNegative,

      precision: this.roundMetric(precision),
      recall: this.roundMetric(recall),
      falsePositiveRate: this.roundMetric(falsePositiveRate),

      threshold,

      meetsRecallTarget: recall >= 0.7,
      meetsFalsePositiveRateTarget: falsePositiveRate <= 0.2,

      processingTimeMs,
    };
  }

  private static safeDivide(numerator: number, denominator: number): number {
    if (denominator === 0) {
      return 0;
    }

    return numerator / denominator;
  }

  private static roundMetric(value: number): number {
    return Math.round(value * 10000) / 10000;
  }
}