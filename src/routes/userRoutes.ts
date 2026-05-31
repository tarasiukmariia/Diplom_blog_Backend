import { Router } from "express";
import multer from "multer";
import UserController from "../controllers/userController";
import { UserService } from "../services/userService";
import { verifyAccessToken } from "../middleware/authMiddleware";
import { ImageService } from "../services/imageService";

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: API for managing users
 */

const router = Router();
const userService = new UserService();
const imageService = new ImageService();
const userController = new UserController(userService, imageService);
const upload = multer();

router.use(verifyAccessToken);

/**
 * @swagger
 * /api/user/me:
 *   get:
 *     summary: Get current user details
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Successfully retrieved user details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.get("/me", userController.getMe.bind(userController));

/**
 * @swagger
 * /api/user/me/avatar:
 *   put:
 *     summary: Update current user avatar
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Avatar image file
 *     responses:
 *       200:
 *         description: Successfully updated current user avatar
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.put(
  "/me/avatar",
  upload.single("avatar"),
  userController.updateMyAvatar.bind(userController)
);

/**
 * @swagger
 * /api/user/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     responses:
 *       200:
 *         description: Successfully retrieved user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.get("/:id", userController.getUser.bind(userController));

/**
 * @swagger
 * /api/user/{id}:
 *   put:
 *     summary: Update user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Successfully updated user
 */
router.put("/:id", userController.updateUser.bind(userController));

/**
 * @swagger
 * /api/user/{id}:
 *   delete:
 *     summary: Delete user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     responses:
 *       204:
 *         description: Successfully deleted user
 */
router.delete("/:id", userController.deleteUser.bind(userController));

export default router;
