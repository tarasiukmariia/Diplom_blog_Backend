import { Router } from "express";
import multer from "multer";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";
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
  verifyAccessToken,
  requireRole(["writer"]),
  upload.single("image"),
  galleryController.uploadImage.bind(galleryController)
);

/**
 * @swagger
 * /api/gallery:
 *   get:
 *     summary: Get gallery images
 *     tags: [Gallery]
 *     parameters:
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter images by author ID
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

/**
 * @swagger
 * /api/gallery/{id}:
 *   delete:
 *     summary: Delete a gallery image
 *     tags: [Gallery]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Gallery image ID
 *     responses:
 *       204:
 *         description: Gallery image deleted successfully
 */
router.delete(
  "/:id",
  verifyAccessToken,
  requireRole(["writer"]),
  galleryController.deleteImage.bind(galleryController)
);

export default router;
