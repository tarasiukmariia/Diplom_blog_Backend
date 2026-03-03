import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import CommentController from "../controllers/commentController";
import CommentService from "../services/commentService";

const router = Router();
const commentService = new CommentService();
const commentController = new CommentController(commentService);

router.use(authenticateToken);

router.post("/", commentController.createComment.bind(commentController));
router.delete(
  "/:commentId",
  requireRole(["admin"]),
  commentController.deleteComment.bind(commentController)
);

export default router;
