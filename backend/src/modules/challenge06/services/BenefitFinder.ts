import { ChallengePolicy }
  from "../domain/ChallengePolicy";

import { Benefit }
  from "../domain/Benefit";

export class BenefitFinder {

  findBenefit(
    policy: ChallengePolicy,
    benefitType: string
  ): Benefit {

    const benefit =
      policy.benefits.find(
        item =>
          item.type ===
          benefitType
      );

    if (!benefit) {

      throw new Error(
        `Benefit not found: ${benefitType}`
      );

    }

    return benefit;

  }

}