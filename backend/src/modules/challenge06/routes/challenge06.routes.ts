import { Router } from "express";

import { CoverageController } from "../controllers/CoverageController";

const router = Router();

const coverageController =
  new CoverageController();

router.post(
  "/calculate",
  coverageController.calculate
);

router.post(
  "/process-expenses",
  coverageController.processExpenses
);

export default router;