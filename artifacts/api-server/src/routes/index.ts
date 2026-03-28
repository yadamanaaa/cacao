import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chocolatesRouter from "./chocolates";
import chocolateLogsRouter from "./chocolate-logs";
import recommendRouter from "./recommend";
import diagnosisRouter from "./diagnosis";
import reviewsRouter from "./reviews";
import placesRouter from "./places";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chocolatesRouter);
router.use(chocolateLogsRouter);
router.use(recommendRouter);
router.use(diagnosisRouter);
router.use(reviewsRouter);
router.use(placesRouter);

export default router;
