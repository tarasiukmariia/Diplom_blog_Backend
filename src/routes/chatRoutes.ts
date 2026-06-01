import { Router } from "express";
import { requireRole, verifyAccessToken } from "../middleware/authMiddleware";
import ChatController from "../controllers/chatController";
import ChatService from "../services/chatService";

const router = Router();
const chatService = new ChatService();
const chatController = new ChatController(chatService);

router.use(verifyAccessToken, requireRole(["reader", "writer"]));

router.get("/", chatController.getChat.bind(chatController));
router.post("/messages", chatController.sendMessage.bind(chatController));
router.delete("/", chatController.clearChat.bind(chatController));

export default router;
