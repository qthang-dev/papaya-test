import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

export class DiagnosisProcedureMismatchRule implements FraudRule {
  readonly name = 'diagnosis_procedure_mismatch' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    const validProcedureCodes = context.validDiagnosisProcedurePairs.get(
      claim.diagnosisCode,
    );

    if (!validProcedureCodes) {
      return {
        rule: this.name,
        severity: 4,
        evidence:
          `Diagnosis ${claim.diagnosisCode} has no configured valid procedure mapping. ` +
          `Submitted procedure(s): ${claim.procedureCodes.join(', ')}.`,
      };
    }

    const invalidProcedureCodes = claim.procedureCodes.filter(
      (procedureCode) => !validProcedureCodes.includes(procedureCode),
    );

    if (invalidProcedureCodes.length === 0) {
      return undefined;
    }

    return {
      rule: this.name,
      severity: 4,
      evidence:
        `Diagnosis-procedure mismatch detected. Diagnosis ${claim.diagnosisCode} ` +
        `is not clinically associated with procedure(s): ${invalidProcedureCodes.join(
          ', ',
        )}. Valid procedure(s): ${validProcedureCodes.join(', ')}.`,
    };
  }
}