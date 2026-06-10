import { Benefit, BenefitType, SubBenefit } from '../domain/Benefit';
import { Policy } from '../domain/Policy';

export class PolicyLookup {
  static findBenefit(policy: Policy, benefitType: BenefitType): Benefit | undefined {
    return policy.benefits.find((benefit) => benefit.type === benefitType);
  }

  static findSubBenefit(
    benefit: Benefit | undefined,
    subBenefitName: string,
  ): SubBenefit | undefined {
    if (!benefit) {
      return undefined;
    }

    return benefit.subBenefits.find(
      (subBenefit) => subBenefit.name === subBenefitName,
    );
  }
}