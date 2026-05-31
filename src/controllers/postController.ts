import { Request, Response } from "express";
import mongoose from "mongoose";
import { PostService } from "../services/postService";
import { ImageService } from "../services/imageService";
import { ComplaintService } from "../services/complaintService";
import { PostStatus } from "../models/postModel";
import MailService from "../services/mailService";
import SubscriptionService from "../services/subscriptionService";

class PostController {
  constructor(
    private postService: PostService,
    private imageService: ImageService,
    private complaintService: ComplaintService,
    private mailService: MailService,
    private subscriptionService: SubscriptionService,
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
        req.file.originalname,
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
        authorId = "",
        authorIds = "",
        sort = "date-desc",
        page = 1,
        limit = 10,
      } = req.query as {
        search?: string;
        authorId?: string;
        authorIds?: string;
        sort?: string;
        page?: string;
        limit?: string;
      };
      const authorIdList = authorIds
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
      if (authorId && !mongoose.Types.ObjectId.isValid(authorId)) {
        return res.status(400).json({ message: "Invalid authorId" });
      }
      if (authorIdList.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
        return res.status(400).json({ message: "Invalid authorIds" });
      }
      const posts = await this.postService.getPosts({
        search,
        authorId,
        authorIds: authorIdList,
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
      const user = req.user as { id?: string; role?: string } | undefined;
      const post = await this.postService.getPost(slug);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      const authorId = post.author?.id?.toString?.() || post.author?.toString();
      const canViewUnapproved =
        user?.role === "admin" || (!!user?.id && authorId === user.id);

      if (post.status !== "approved" && !canViewUnapproved) {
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
      const user = req.user as { id: string };
      const existingPost = await this.postService.getPost(req.params.slug);

      if (!existingPost) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (existingPost.author.id.toString() !== user.id) {
        return res
          .status(403)
          .json({ message: "You are not authorized to update this post" });
      }

      if (existingPost.status === "pending") {
        return res.status(409).json({
          message: "Останні зміни вже очікують на перевірку",
        });
      }

      let imageUrl;
      if (req.file) {
        imageUrl = await this.imageService.uploadImageFromBuffer(
          req.file.buffer,
          req.file.originalname,
        );
      }

      const updatedData = {
        ...req.body,
        ...(imageUrl && { imageUrl }),
        status: "pending" as PostStatus,
        ...(existingPost.status === "approved" &&
          !existingPost.subscribersNotifiedAt && {
            subscribersNotifiedAt: new Date(),
          }),
      };

      const post = await this.postService.updatePost(
        req.params.slug,
        updatedData,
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

  async getPostsForModeration(req: Request, res: Response) {
    try {
      const {
        status = "pending",
        page = 1,
        limit = 10,
      } = req.query as {
        status?: PostStatus;
        page?: string;
        limit?: string;
      };

      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }

      const posts = await this.postService.getPostsForModeration({
        status,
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

  async updatePostStatus(req: Request, res: Response) {
    try {
      const { status } = req.body as { status?: PostStatus };

      if (!status || !["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }

      const existingPost = await this.postService.getPost(req.params.slug);
      if (!existingPost) {
        return res.status(404).json({ message: "Post not found" });
      }

      const post = await this.postService.updatePostStatus(
        req.params.slug,
        status,
      );

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const shouldNotifySubscribers =
        status === "approved" &&
        existingPost.status !== "approved" &&
        !existingPost.subscribersNotifiedAt;

      if (shouldNotifySubscribers) {
        const author = post.author as unknown as {
          id?: string;
          username?: string;
        };
        const authorId = author?.id || post.author?.toString();
        const subscribers =
          await this.subscriptionService.getSubscribersForArtist(authorId);
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const postUrl = `${frontendUrl.replace(/\/$/, "")}/post/${post.slug}`;

        await Promise.all(
          subscribers.map((subscriber) =>
            this.mailService.sendNewPostNotification(
              subscriber.email,
              author?.username || "Візажист",
              post.title,
              postUrl,
            ),
          ),
        );
        await this.postService.markSubscribersNotified(post.slug);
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
}

export default PostController;
