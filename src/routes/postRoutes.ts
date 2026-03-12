import { Router } from "express";
import multer from "multer";
import PostController from "../controllers/postController";
import { PostService } from "../services/postService";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import { UserService } from "../services/userService";
import { ImageService } from "../services/imageService";

/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: API for managing posts
 */

const router = Router();
const postService = new PostService();
const userService = new UserService();
const imageService = new ImageService();
const postController = new PostController(
  postService,
  userService,
  imageService
);

const upload = multer();
router.use(authenticateToken);

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Post'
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
 *     responses:
 *       200:
 *         description: Successfully retrieved posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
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
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Post'
 *     responses:
 *       200:
 *         description: Successfully updated the post
 */
router.put(
  "/:slug",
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
 *       200:
 *         description: Successfully deleted the post
 */
router.delete(
  "/:slug",
  requireRole(["admin"]),
  postController.deletePost.bind(postController)
);

export default router;
