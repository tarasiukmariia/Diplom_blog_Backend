import Comment, { IComment } from "../models/commentModel";
import Post from "../models/postModel";
import mongoose from "mongoose";

class CommentService {
  async createComment(
    content: string,
    author: string,
    postId: string
  ): Promise<IComment[]> {
    const post = await Post.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    const comment = new Comment({ content, author, post: postId });
    await comment.save();

    post.comments.push(comment._id as mongoose.Types.ObjectId);
    await post.save();

    const populatedComments = await Comment.find({ post: postId })
      .populate({ path: "author", select: "username" })
      .exec();

    return populatedComments;
  }

  async deleteComment(commentId: string, userId: string): Promise<void> {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new Error("Comment not found");
    }

    if (!comment.author.equals(userId)) {
      throw new Error("Unauthorized");
    }

    await comment.deleteOne();
  }
}

export default CommentService;
