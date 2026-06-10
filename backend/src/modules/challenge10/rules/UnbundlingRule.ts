import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

export class UnbundlingRule implements FraudRule {
  readonly name = 'unbundling' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    const submittedProcedureSet = new Set(claim.procedureCodes);

    for (const [
      bundledProcedureCode,
      componentProcedureCodes,
    ] of context.bundledProcedureMap.entries()) {
      const alreadyUsesBundledCode =
        submittedProcedureSet.has(bundledProcedureCode);

      if (alreadyUsesBundledCode) {
        continue;
      }

      const containsAllComponents = componentProcedureCodes.every(
        (procedureCode) => submittedProcedureSet.has(procedureCode),
      );

      if (!containsAllComponents) {
        continue;
      }

      return {
        rule: this.name,
        severity: 3,
        evidence:
          `Possible unbundling detected. Claim includes individual procedures ` +
          `${componentProcedureCodes.join(', ')} that should be billed as bundled code ${bundledProcedureCode}.`,
      };
    }

    return undefined;
  }
}