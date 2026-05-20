import { Router, type IRouter } from "express";
import healthRouter from "./health";
import simiRouter from "./simi";

const router: IRouter = Router();

router.use(healthRouter);
router.use(simiRouter);

export default router;
