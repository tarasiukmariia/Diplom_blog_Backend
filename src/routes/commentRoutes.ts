import { Router } from "express";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";
import CommentController from "../controllers/commentController";
import CommentService from "../services/commentService";

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: API for managing comments
 */

const router = Router();
const commentService = new CommentService();
const commentController = new CommentController(commentService);

router.use(verifyAccessToken);

/**
 * @swagger
 * /api/comments:
 *   post:
 *     summary: Create a new comment
 *     tags: [Comments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCommentRequest'
 *     responses:
 *       201:
 *         description: Comments retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 */
router.post("/", commentController.createComment.bind(commentController));

/**
 * @swagger
 * /api/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment by ID
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: The comment ID
 *     responses:
 *       204:
 *         description: Comment deleted successfully
 */
router.delete(
  "/:commentId",
  requireRole(["admin"]),
  commentController.deleteComment.bind(commentController)
);

export default router;
