import { Request, Response } from "express";
import mongoose from "mongoose";
import { PostService } from "../services/postService";
import { UserService } from "../services/userService";
import { ImageService } from "../services/imageService";
import { ComplaintService } from "../services/complaintService";

class PostController {
  constructor(
    private postService: PostService,
    private imageService: ImageService,
    private complaintService: ComplaintService
  ) {}

  async createPost(req: Request, res: Response) {
    try {
      const { title, excerpt, content, slug } = req.body;
      const user = req.user as { id: string; email: string };

      if (!req.file) {
        return res.status(400).json({ message: "Image file is required" });
      }

      const imageUrl = await this.imageService.uploadImageFromBuffer(
        req.file.buffer,
        req.file.originalname
      );

      const post = await this.postService.createPost({
        slug,
        title,
        excerpt,
        imageUrl,
        content,
        date: new Date(),
        author: new mongoose.Types.ObjectId(user.id),
      });
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getPosts(req: Request, res: Response) {
    try {
      const {
        search = "",
        author = "",
        sort = "date-desc",
        page = 1,
        limit = 10,
      } = req.query as {
        search?: string;
        author?: string;
        sort?: string;
        page?: string;
        limit?: string;
      };
      const posts = await this.postService.getPosts({
        search,
        author,
        sort,
        page: Number(page),
        limit: Number(limit),
      });
      res.status(200).json(posts);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getPost(req: Request, res: Response) {
    try {
      const { slug } = req.params;
      const post = await this.postService.getPost(slug);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.status(200).json(post);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updatePost(req: Request, res: Response) {
    try {
      let imageUrl;
      if (req.file) {
        imageUrl = await this.imageService.uploadImageFromBuffer(
          req.file.buffer,
          req.file.originalname
        );
      }

      const updatedData = {
        ...req.body,
        ...(imageUrl && { imageUrl }),
      };

      const post = await this.postService.updatePost(
        req.params.slug,
        updatedData
      );
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.status(200).json(post);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deletePost(req: Request, res: Response) {
    try {
      const user = req.user as { id: string; role: string };
      const post = await this.postService.getPost(req.params.slug);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (user.role === "writer" && post.author.id.toString() !== user.id) {
        return res
          .status(403)
          .json({ message: "You are not authorized to delete this post" });
      }

      const result = await this.postService.deletePost(req.params.slug);
      if (!result) {
        return res.status(404).json({ message: "Post not found" });
      }

      await this.complaintService.deleteComplaintsByPostId(post.id);

      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getRelatedPosts(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const relatedPosts = await this.postService.getRelatedPosts(id);
      res.status(200).json(relatedPosts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch related posts" });
    }
  }
}

export default PostController;
