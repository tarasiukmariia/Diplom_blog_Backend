import { Router } from "express";
import multer from "multer";
import PostController from "../controllers/postController";
import { PostService } from "../services/postService";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
  requireRole,
} from "../middleware/authMiddleware";
import { ImageService } from "../services/imageService";
import { ComplaintService } from "../services/complaintService";
import MailService from "../services/mailService";
import SubscriptionService from "../services/subscriptionService";

/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: API for managing posts
 */

const router = Router();
const postService = new PostService();
const imageService = new ImageService();
const complaintService = new ComplaintService();
const mailService = new MailService();
const subscriptionService = new SubscriptionService();
const postController = new PostController(
  postService,
  imageService,
  complaintService,
  mailService,
  subscriptionService
);

const upload = multer();

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/CreatePostRequest'
 *     responses:
 *       201:
 *         description: Post created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 */
router.post(
  "/",
  verifyAccessToken,
  upload.single("image"),
  requireRole(["writer"]),
  postController.createPost.bind(postController)
);

/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: Get all posts
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term to filter posts by title or content
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *         description: Filter posts by exact author ID
 *       - in: query
 *         name: authorIds
 *         schema:
 *           type: string
 *         description: Filter posts by comma-separated exact author IDs
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [date-desc, date-asc, title-asc, title-desc]
 *         description: Sort order for posts
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of posts per page
 *     responses:
 *       200:
 *         description: Successfully retrieved posts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 posts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Post'
 *                 total:
 *                   type: integer
 *                   description: Total number of posts
 */
router.get("/", postController.getPosts.bind(postController));

/**
 * @swagger
 * /api/posts/moderation:
 *   get:
 *     summary: Get posts for moderation
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Successfully retrieved posts for moderation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 posts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Post'
 *                 total:
 *                   type: integer
 */
router.get(
  "/moderation",
  verifyAccessToken,
  requireRole(["admin"]),
  postController.getPostsForModeration.bind(postController)
);

/**
 * @swagger
 * /api/posts/{slug}:
 *   get:
 *     summary: Get a post by slug
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the post
 *     responses:
 *       200:
 *         description: Successfully retrieved the post
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 */
router.get("/:slug", optionalVerifyAccessToken, postController.getPost.bind(postController));

/**
 * @swagger
 * /api/posts/{slug}:
 *   put:
 *     summary: Update a post by slug
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the post
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UpdatePostRequest'
 *     responses:
 *       200:
 *         description: Successfully updated the post
 *       409:
 *         description: The post already has changes awaiting moderation
 */
router.put(
  "/:slug",
  verifyAccessToken,
  upload.single("image"),
  requireRole(["writer"]),
  postController.updatePost.bind(postController)
);

/**
 * @swagger
 * /api/posts/{slug}:
 *   delete:
 *     summary: Delete a post by slug
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the post
 *     responses:
 *       204:
 *         description: Successfully deleted the post
 */
router.delete(
  "/:slug",
  verifyAccessToken,
  requireRole(["admin", "writer"]),
  postController.deletePost.bind(postController)
);

/**
 * @swagger
 * /api/posts/{slug}/status:
 *   patch:
 *     summary: Update post moderation status
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *     responses:
 *       200:
 *         description: Successfully updated post status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 */
router.patch(
  "/:slug/status",
  verifyAccessToken,
  requireRole(["admin"]),
  postController.updatePostStatus.bind(postController)
);

/**
 * @swagger
 * /api/posts/{id}/related:
 *   get:
 *     summary: Get related posts
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the current post
 *     responses:
 *       200:
 *         description: Successfully retrieved related posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 */
router.get("/:id/related", postController.getRelatedPosts.bind(postController));

export default router;
