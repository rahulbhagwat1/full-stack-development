import express from "express";
import authUserMiddleware from "../middleware/authUserMiddleware.js";
import { getMessage,sendMessage } from "../controllers/messageControl.js";

const messageRouter = express.Router();

messageRouter.use(authUserMiddleware);

messageRouter.post("/",sendMessage);
messageRouter.get("/:chatId",getMessage);
messageRouter.post("/:chatId",sendMessage);

// messageRouter.post("/message" ,message);

export default messageRouter;