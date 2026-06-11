# AI Challenge 06 — Policy Benefits Calculator

## Overview

This module implements a reusable Policy Benefits Calculator for medical insurance claims.

It takes:

- a policy JSON definition
- a list of medical expenses

and returns:

- covered amount per expense
- deductible amount
- copay amount
- member payment amount
- decision
- human-readable explanation
- remaining annual / visit / sub-benefit limits
- final summary by benefit

The implementation is designed as a modular rule-based calculation engine rather than a hardcoded script.

---

## Domain Terms

| Term | Meaning |
|---|---|
| Annual limit | Maximum amount the insurer pays for a benefit in one policy year |
| Sub-benefit | A smaller coverage item under a benefit, such as Doctor Visit or Diagnostic Tests |
| Per-visit limit | Maximum eligible amount per visit or claim |
| Copay | Amount the member pays after eligible amount is calculated |
| Deductible | Amount the member must pay before insurance starts covering |
| Waiting period | Number of days after policy effective date before a benefit becomes active |
| Exclusion | A condition or treatment not covered by the policy |
| Covered amount | Amount paid by the insurer |
| Member pays | Amount paid by the member |

---

## Features

- Annual benefit limits
- Per-visit / per-event / per-day sub-benefit limits
- Per-year sub-benefit limits
- Visit count limits
- Percentage copay
- Fixed copay
- Maximum copay per visit
- Annual deductible
- Waiting period denial
- Exclusion denial
- Chronological processing of expenses
- Limit consumption across multiple claims
- Human-readable explanations
- Final remaining balance summary
- Unit and integration tests

---

## Architecture

```txt
PolicyBenefitsCalculator
  ├── CalculationContext
  ├── ClaimState
  ├── Rules
  │   ├── BenefitExistsRule
  │   ├── SubBenefitExistsRule
  │   ├── ExclusionRule
  │   ├── WaitingPeriodRule
  │   ├── VisitLimitRule
  │   ├── SubBenefitLimitRule
  │   ├── AnnualLimitPrecheckRule
  │   ├── DeductibleRule
  │   ├── CopayRule
  │   └── AnnualLimitCapRule
  └── Services
      ├── LimitTracker
      ├── PolicyLookup
      └── ExplanationBuilder

---

## Calculation Flow

For each expense:

1. Sort expenses by date
2. Find benefit
3. Find sub-benefit
4. Check exclusions
5. Check waiting period
6. Check visit limit
7. Apply sub-benefit limits
8. Check annual limit availability
9. Apply deductible
10. Apply copay
11. Cap final covered amount by annual limit
12. Update claim state
13. Return claim result with explanation

Earlier claims consume limits and affect later claims.

# Data Files
src/modules/challenge06/data/policy.json
src/modules/challenge06/data/expenses.json
src/modules/challenge06/data/expected-output.json

The expense file includes 20 medical expenses covering:

normal covered claims
partially covered claims due to copay
fixed copay
deductible
waiting period denial
exclusion denial
per-visit limit reduction
visit limit exhaustion
sub-benefit yearly limit exhaustion
annual limit partial coverage
annual limit exhaustion
unknown sub-benefit denial

## Run Tests
From backend folder
npm install
npm run test:challenge06

## Test Coverage
The test suite includes:

full integration test for all 20 expenses
normal full coverage
percentage copay
max copay cap
fixed copay
deductible before copay
waiting period denial
exclusion denial
per-visit limit
visit limit exhaustion
sub-benefit yearly limit partial coverage
sub-benefit yearly limit exhaustion
annual limit partial coverage
annual limit exhaustion with chronological processing
unknown benefit denial
unknown sub-benefit denial
final summary remaining balances

## Expected Test Result
PolicyBenefitsCalculator.integration.spec.ts
  ✓ calculates all 20 expenses and matches expected output

PolicyBenefitsCalculator.spec.ts
  ✓ approves a fully covered claim when no copay, deductible, or limit reduction applies
  ✓ applies percentage copay
  ✓ caps percentage copay by maxPerVisit
  ✓ applies fixed copay
  ✓ applies deductible before copay
  ✓ denies claim during waiting period
  ✓ denies claim matching exclusion
  ✓ applies per-visit limit
  ✓ denies claim when visit limit is exhausted
  ✓ partially covers claim when sub-benefit yearly limit has remaining balance less than claim
  ✓ denies claim when sub-benefit yearly limit is exhausted
  ✓ partially covers claim when annual limit remaining is less than calculated covered amount
  ✓ denies claim when annual limit is exhausted by earlier chronological claims
  ✓ denies unknown benefit type
  ✓ denies unknown sub-benefit
  ✓ returns summary with remaining balances after all expenses are processed


## Timeline
Estimated: 3.5 hours

Breakdown:

Task	Estimate
Requirement analysis and policy schema design	30 minutes
Domain model and calculator architecture	45 minutes
Rule implementation	75 minutes
Sample policy, expenses, and expected output	30 minutes
Unit and integration tests	45 minutes
README and final cleanup	15 minutes

## Future extensions:

Network provider validation
Pre-authorization rule
Lifetime benefit limit
Currency conversion
Provider risk scoring
ICD diagnosis code matching

## Design Decisions
Rule-based engine

The calculator is implemented as a rule pipeline. This avoids a large procedural function and makes each business rule independently testable.

Separate state tracking

Limit usage is tracked in ClaimState and updated through LimitTracker.

This makes chronological processing explicit and prevents hidden side effects across rules.

Reason codes and human-readable explanations

Each claim result contains both:

reasonCodes for system/audit usage
reason for human-readable explanation
Annual limit consumption

Annual benefit limit is consumed by the final coveredAmount, which represents the insurer-paid amount.

Sub-benefit yearly limits are consumed by eligibleAmount, which represents the amount accepted under that sub-benefit before deductible and copay.