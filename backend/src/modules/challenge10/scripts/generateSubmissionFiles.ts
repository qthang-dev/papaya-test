import { mkdirSync, writeFileSync } from 'node:fs';

import { FraudScoringEngine } from '../engine/FraudScoringEngine';
import { DatasetGenerator } from '../services/DatasetGenerator';
import { MetricsCalculator } from '../services/MetricsCalculator';

import { serializeClaim } from '../domain/SerializedClaim';
import { serializeFraudResult } from '../domain/SerializedFraudResult';

const OUTPUT_DIR = new URL('../data/', import.meta.url);

const FRAUD_THRESHOLD = 35;

function writeJsonFile(filename: string, data: unknown): void {
  mkdirSync(OUTPUT_DIR, {
    recursive: true,
  });

  writeFileSync(
    new URL(filename, OUTPUT_DIR),
    `${JSON.stringify(data, null, 2)}\n`,
  );
}

const generator = new DatasetGenerator();
const { claims, fraudSummary } = generator.generate();

const engine = new FraudScoringEngine();

const startedAt = performance.now();
const results = engine.scoreClaims(claims);
const endedAt = performance.now();

const processingTimeMs = Math.round(endedAt - startedAt);

const metrics = MetricsCalculator.calculate(
  claims,
  results,
  FRAUD_THRESHOLD,
  processingTimeMs,
);

writeJsonFile('claims.json', {
  generated_at: new Date().toISOString(),
  total_claims: claims.length,
  fraud_summary: fraudSummary,
  claims: claims.map(serializeClaim),
});

writeJsonFile('scored-output.json', {
  generated_at: new Date().toISOString(),
  threshold: FRAUD_THRESHOLD,
  results: results.map(serializeFraudResult),
});

writeJsonFile('metrics-report.json', {
  generated_at: new Date().toISOString(),
  ...metrics,
});

console.log(`Generated ${claims.length} claims`);
console.log(`Processing time: ${processingTimeMs}ms`);
console.log(`Precision: ${metrics.precision}`);
console.log(`Recall: ${metrics.recall}`);
console.log(`False positive rate: ${metrics.falsePositiveRate}`);
console.log(`Meets recall target: ${metrics.meetsRecallTarget}`);
console.log(
  `Meets FPR target: ${metrics.meetsFalsePositiveRateTarget}`,
);