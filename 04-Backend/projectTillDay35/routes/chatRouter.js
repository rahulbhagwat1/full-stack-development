import express from "express";
import authUserMiddleware from "../middleware/authUserMiddleware.js";
import { createChat , recentChat ,getSingleChat ,deleteChat } from "../controllers/chatControl.js";
import rateLimiter from "../middleware/rateLimiter.js";
import loadUserMiddleware from "../middleware/loadUser.js"


const chatRouter = express.Router();

chatRouter.use(authUserMiddleware);
chatRouter.use(rateLimiter);
chatRouter.use(loadUserMiddleware);

chatRouter.post("/createChat",createChat);
chatRouter.get("/recentChat",recentChat);
chatRouter.get("/:chatId",getSingleChat);
chatRouter.delete("/:chatId",deleteChat);

export default chatRouter;