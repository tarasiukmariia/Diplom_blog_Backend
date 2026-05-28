import express from "express";
import multer from "multer";
import { requireRole, verifyAccessToken } from "../middleware/authMiddleware";
import ImageController from "../controllers/imageController";
import { ImageService } from "../services/imageService";

/**
 * @swagger
 * tags:
 *   name: Images
 *   description: API for managing image uploads
 */

/**
 * @swagger
 * /api/images/upload:
 *   post:
 *     summary: Upload an image
 *     tags: [Images]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: The image file to upload
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 imageUrl:
 *                   type: string
 *                   description: URL of the uploaded image
 *       400:
 *         description: No file uploaded
 *       500:
 *         description: Server error
 */

const router = express.Router();
const imageService = new ImageService();
const imageController = new ImageController(imageService);

const upload = multer();

router.post(
  "/upload",
  verifyAccessToken,
  upload.single("image"),
  requireRole(["admin", "writer"]),
  imageController.uploadImage.bind(imageController)
);

export default router;
