import { Router } from "express";
import UserController from "../controllers/userController";
import { UserService } from "../services/userService";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: API for managing users
 */

const router = Router();
const userService = new UserService();
const userController = new UserController(userService);

router.use(authenticateToken);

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
