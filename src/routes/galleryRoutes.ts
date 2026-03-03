import { Router } from "express";
import multer from "multer";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import GalleryController from "../controllers/galleryController";
import GalleryService from "../services/galleryService";
import { ImageService } from "../services/imageService";

const router = Router();

const galleryService = new GalleryService();
const imageService = new ImageService();
const galleryController = new GalleryController(galleryService, imageService);

const upload = multer();

router.use(authenticateToken);

router.post(
  "/upload",
  upload.single("image"),
  requireRole(["admin"]),
  galleryController.uploadImage.bind(galleryController)
);
router.get("/", galleryController.getImages.bind(galleryController));

export default router;
