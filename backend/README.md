## AI Engineering Challenges

### Challenge 06 — Policy Benefits Calculator

A reusable insurance policy benefits calculator that handles:

- annual limits
- sub-benefit limits
- visit limits
- deductible
- percentage and fixed copay
- waiting periods
- exclusions
- chronological claim processing
- human-readable explanations
- final remaining balance summary

Run:

```bash
npm run test:challenge06
```

Details
src/modules/challenge06/README.md

### Challenge 10 — Fraud Detection Scoring Engine

A rule-based fraud scoring engine that analyzes generated insurance claims and assigns risk scores from 0 to 100 with itemized evidence.

Includes:

2,000 generated claims
200 embedded fraudulent claims
8 detection rules
ranked scored output
precision / recall / false positive rate report
24 unit tests
runtime validation under 30 seconds

Run:
```bash
npm run test:challenge10
npm run generate:challenge10
```

Details
src/modules/challenge10/README.md
