export interface MetricsReport {
  totalClaims: number;
  actualFraudCount: number;
  predictedFraudCount: number;

  truePositive: number;
  falsePositive: number;
  trueNegative: number;
  falseNegative: number;

  precision: number;
  recall: number;
  falsePositiveRate: number;

  threshold: number;

  meetsRecallTarget: boolean;
  meetsFalsePositiveRateTarget: boolean;

  processingTimeMs: number;
}