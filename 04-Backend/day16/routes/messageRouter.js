import express from "express";
import authUserMiddleware from "../middleware/authUserMiddleware.js";
import { getMessage,sendMessage } from "../controllers/messageControl.js";
import rateLimiter from "../middleware/rateLimiter.js";
import tokenUsageMiddleware from "../middleware/tokenUsageMiddleware.js";
import loadUserMiddleware from "../middleware/loadUser.js";

const messageRouter = express.Router();

messageRouter.use(authUserMiddleware);
messageRouter.use(rateLimiter);

messageRouter.post("/",tokenUsageMiddleware,loadUserMiddleware,sendMessage);
messageRouter.get("/:chatId",loadUserMiddleware,getMessage);
messageRouter.post("/:chatId",tokenUsageMiddleware,loadUserMiddleware,sendMessage);

// messageRouter.post("/message" ,message);

export default messageRouter;