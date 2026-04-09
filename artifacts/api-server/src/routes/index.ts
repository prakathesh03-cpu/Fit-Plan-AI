import { Router, type IRouter } from "express";
import healthRouter from "./health";
import userProfileRouter from "./fitness/userProfile";
import plansRouter from "./fitness/plans";
import checkinsRouter from "./fitness/checkins";
import statsRouter from "./fitness/stats";
import chatRouter from "./fitness/chat";
import openaiConversationsRouter from "./openai/conversations";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", userProfileRouter);
router.use("/plans", plansRouter);
router.use("/checkins", checkinsRouter);
router.use("/stats", statsRouter);
router.use("/chat", chatRouter);
router.use("/openai/conversations", openaiConversationsRouter);

export default router;
