# AI Challenge 10 — Fraud Detection Scoring Engine

## Overview

This module implements a rule-based fraud detection scoring engine for insurance claims.

The engine analyzes generated claim data and assigns each claim a risk score from `0` to `100`, together with itemized evidence for every triggered fraud rule.

The implementation is designed as a modular, testable rule engine rather than a hardcoded script.

---

## Challenge Scope

This solution includes:

* 2,000 generated insurance claims
* Approximately 500 unique members
* Approximately 50 unique providers
* Around 200 intentionally embedded fraudulent claims
* 8 fraud detection rules
* Risk score from 0 to 100
* Ranked scored output
* Precision / recall / false positive rate report
* Unit tests for individual rules and edge cases
* Runtime validation for processing 2,000 claims under 30 seconds

---

## Fraud Patterns Embedded in Dataset

The dataset intentionally embeds the following known fraud patterns:

| Pattern                        |   Count |
| ------------------------------ | ------: |
| Duplicate claims               |      30 |
| Rapid re-submissions           |      30 |
| Upcoded claims                 |      30 |
| Unbundled claims               |      25 |
| Phantom billing                |      25 |
| Weekend surgical anomalies     |      20 |
| Diagnosis-procedure mismatches |      20 |
| Amount clustering              |      20 |
| **Total**                      | **200** |

The `is_fraud` and `fraud_pattern` fields are included in the generated dataset as ground truth labels for metrics calculation.

---

## Implemented Rules

### 1. Duplicate Claim

Flags claims with the same:

* member
* provider
* claim date
* diagnosis

This is considered a high-confidence fraud signal.

### 2. Rapid Re-submission

Flags claims from the same member with the same diagnosis submitted within 7 days.

This may indicate repeated billing or claim splitting.

### 3. Upcoding

Flags claims where the submitted amount is more than 2 standard deviations above the mean amount for the same procedure code.

This detects unusually expensive billing for a procedure.

### 4. Unbundling

Flags claims that bill individual procedure codes when a bundled procedure code exists.

The knowledge base includes at least 5 bundled procedure mappings.

### 5. Phantom Billing

Flags providers submitting more than 30 claims in a single day.

This may indicate billing for services not actually rendered.

### 6. Weekend Anomaly

Flags surgical procedures performed on weekends by providers with less than 5% historical weekend claim volume.

This detects unusual provider behavior.

### 7. Diagnosis-Procedure Mismatch

Flags procedures that are not clinically associated with the submitted diagnosis code.

The knowledge base includes at least 10 diagnosis-procedure mappings.

### 8. Amount Clustering

Flags claim amounts within 5% below the 50,000 auto-approval threshold.

This detects suspicious billing just under approval limits.

---

## Scoring Design

Each triggered rule returns:

```json
{
  "rule": "upcoding",
  "severity": 4,
  "evidence": "Submitted amount 85,000 for procedure PROC-X is 2.8 standard deviations above the mean of 32,000"
}
```

The risk score is calculated as:

```txt
weighted score = sum(rule severity × rule weight)
risk score = normalized weighted score from 0 to 100
```

The final output is sorted by `risk_score` in descending order.

---

## Rule Weights

| Rule                         | Severity | Weight rationale                                       |
| ---------------------------- | -------: | ------------------------------------------------------ |
| Duplicate claim              |        5 | High-confidence signal with exact matching identifiers |
| Phantom billing              |        5 | Strong provider-level anomaly                          |
| Upcoding                     |        4 | Strong statistical billing anomaly                     |
| Diagnosis-procedure mismatch |        4 | Strong medical consistency anomaly                     |
| Rapid re-submission          |        3 | Suspicious but may be legitimate follow-up care        |
| Unbundling                   |        3 | Suspicious billing pattern                             |
| Weekend anomaly              |        3 | Suspicious provider behavior depending on history      |
| Amount clustering            |        2 | Weak signal unless combined with other rules           |

Higher-confidence fraud indicators are weighted more heavily. Lower-confidence behavioral indicators are still useful, but they should not dominate the score alone.

---

## Architecture

```txt
challenge10/
  domain/
    Claim.ts
    FraudFlag.ts
    FraudResult.ts
    MetricsReport.ts
    RuleConfig.ts

  engine/
    FraudScoringEngine.ts
    FraudContext.ts
    ScoreNormalizer.ts

  rules/
    DuplicateClaimRule.ts
    RapidResubmissionRule.ts
    UpcodingRule.ts
    UnbundlingRule.ts
    PhantomBillingRule.ts
    WeekendAnomalyRule.ts
    DiagnosisProcedureMismatchRule.ts
    AmountClusteringRule.ts

  services/
    ClaimAnalytics.ts
    DatasetGenerator.ts
    FraudKnowledgeBase.ts
    MetricsCalculator.ts

  scripts/
    generateSubmissionFiles.ts

  data/
    claims.json
    scored-output.json
    metrics-report.json

  tests/
    FraudScoringEngine.spec.ts
```

---

## Main Entry Point

```ts
import { FraudScoringEngine } from './engine/FraudScoringEngine';

const engine = new FraudScoringEngine();
const results = engine.scoreClaims(claims);
```

---

## Generate Dataset, Scored Output, and Metrics

From the backend folder:

```bash
npm run generate:challenge10
```

This generates:

```txt
src/modules/challenge10/data/claims.json
src/modules/challenge10/data/scored-output.json
src/modules/challenge10/data/metrics-report.json
```

---

## Run Tests

From the backend folder:

```bash
npm run test:challenge10
```

Expected result:

```txt
Test Files  1 passed
Tests       24 passed
```

---

## Metrics

The metrics report includes:

* total claims
* actual fraud count
* predicted fraud count
* true positives
* false positives
* true negatives
* false negatives
* precision
* recall
* false positive rate
* threshold
* processing time

The selected fraud threshold is tuned to satisfy:

```txt
recall >= 70%
false positive rate <= 20%
processing time < 30 seconds
```

---

## Design Decisions

### Rule-based engine

The fraud engine uses independent rule classes. Each rule can be tested, replaced, or extended without changing the main scoring pipeline.

### Precomputed analytics context

The engine builds a shared `FraudContext` before evaluating claims. This avoids repeated expensive scans and keeps processing efficient for 2,000 claims.

### Deterministic dataset generation

The dataset generator uses seeded deterministic generation so tests and metrics are reproducible.

### Explainable output

Each flag includes specific evidence, such as matching duplicate claim IDs, provider daily claim volume, statistical deviation, invalid diagnosis-procedure mappings, or amount threshold proximity.

### Ground truth labels

Generated claims include `is_fraud` and `fraud_pattern` fields so precision and recall can be measured against known embedded fraud patterns.

---

## Timeline Estimate

Estimated implementation time: 4.5 hours

| Task                                       |   Estimate |
| ------------------------------------------ | ---------: |
| Requirement analysis and fraud rule design | 30 minutes |
| Domain models and rule engine architecture | 45 minutes |
| Fraud rule implementation                  | 90 minutes |
| Dataset generator                          | 45 minutes |
| Metrics calculator and output generation   | 30 minutes |
| Unit tests and edge cases                  | 45 minutes |
| README and final cleanup                   | 15 minutes |
