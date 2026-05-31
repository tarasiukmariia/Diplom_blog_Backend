import { Router } from "express";
import multer from "multer";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";
import ArtistController from "../controllers/artistController";
import ArtistService from "../services/artistService";
import { ImageService } from "../services/imageService";

const router = Router();
const artistService = new ArtistService();
const imageService = new ImageService();
const artistController = new ArtistController(artistService, imageService);

const upload = multer();

router.get("/", artistController.getArtists.bind(artistController));

router.put(
  "/me",
  verifyAccessToken,
  requireRole(["writer"]),
  upload.single("avatar"),
  artistController.updateMyProfile.bind(artistController)
);

router.get("/:id", artistController.getArtistById.bind(artistController));

export default router;
