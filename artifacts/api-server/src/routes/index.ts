import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import brandsRouter from "./brands";
import storesRouter from "./stores";
import reviewsRouter from "./reviews";
import reportsRouter from "./reports";
import adminRouter from "./admin";
import recommendRouter from "./recommend";
import diagnosisRouter from "./diagnosis";
import placesRouter from "./places";
import wishlistRouter from "./wishlist";
import analyticsRouter from "./analytics";
import aiSummaryRouter from "./ai-summary";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(brandsRouter);
router.use(storesRouter);
router.use(reviewsRouter);
router.use(reportsRouter);
router.use(adminRouter);
router.use(recommendRouter);
router.use(diagnosisRouter);
router.use(placesRouter);
router.use(wishlistRouter);
router.use(analyticsRouter);
router.use(aiSummaryRouter);

export default router;
