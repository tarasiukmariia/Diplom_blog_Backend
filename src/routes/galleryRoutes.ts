import { Router } from "express";
import multer from "multer";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import GalleryController from "../controllers/galleryController";
import GalleryService from "../services/galleryService";
import { ImageService } from "../services/imageService";

/**
 * @swagger
 * tags:
 *   name: Gallery
 *   description: API for managing gallery images
 */

const router = Router();
const galleryService = new GalleryService();
const imageService = new ImageService();
const galleryController = new GalleryController(galleryService, imageService);

const upload = multer();
router.use(authenticateToken);

/**
 * @swagger
 * /api/gallery/upload:
 *   post:
 *     summary: Upload an image to the gallery
 *     tags: [Gallery]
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
 *     responses:
 *       201:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UploadToGalleryResponse'
 */
router.post(
  "/upload",
  upload.single("image"),
  requireRole(["admin"]),
  galleryController.uploadImage.bind(galleryController)
);

/**
 * @swagger
 * /api/gallery:
 *   get:
 *     summary: Get all gallery images
 *     tags: [Gallery]
 *     responses:
 *       200:
 *         description: Successfully retrieved gallery images
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Gallery'
 */
router.get("/", galleryController.getImages.bind(galleryController));

export default router;
