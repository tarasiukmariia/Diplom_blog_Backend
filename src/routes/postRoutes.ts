import { Router } from "express";
import multer from "multer";
import PostController from "../controllers/postController";
import { PostService } from "../services/postService";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";
import { UserService } from "../services/userService";
import { ImageService } from "../services/imageService";
import { ComplaintService } from "../services/complaintService";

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
const postController = new PostController(
  postService,
  imageService,
  complaintService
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
  requireRole(["admin", "writer"]),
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
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter posts by author ID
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
router.get("/:slug", postController.getPost.bind(postController));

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
 */
router.put(
  "/:slug",
  verifyAccessToken,
  upload.single("image"),
  requireRole(["admin", "writer"]),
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
