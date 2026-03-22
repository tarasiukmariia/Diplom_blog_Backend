import { Request, Response } from "express";
import CommentService from "../services/commentService";

class CommentController {
  constructor(private commentService: CommentService) {}

  async createComment(req: Request, res: Response): Promise<void> {
    try {
      const { content, postId } = req.body;
      const user = req.user as { id: string; email: string };

      const author = user.id;

      const comments = await this.commentService.createComment(
        content,
        author,
        postId
      );
      res.status(201).json(comments);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deleteComment(req: Request, res: Response): Promise<void> {
    try {
      const { commentId } = req.params;
      const user = req.user as { id: string; email: string };

      const userId = user.id;

      await this.commentService.deleteComment(commentId, userId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default CommentController;
