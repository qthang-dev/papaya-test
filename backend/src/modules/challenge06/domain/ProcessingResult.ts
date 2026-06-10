import { ExpenseResult }
  from "./ExpenseResult";

import { CoverageSummary }
  from "./CoverageSummary";

export interface ProcessingResult {

  results: ExpenseResult[];

  summary: CoverageSummary;

}