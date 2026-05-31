import { Request, Response } from "express";
import GalleryService from "../services/galleryService";
import { ImageService } from "../services/imageService";

class GalleryController {
  constructor(
    private galleryService: GalleryService,
    private imageService: ImageService
  ) {}

  async uploadImage(req: Request, res: Response) {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "Image file is required" });
      }

      const userJwt = req.user as { id?: string };
      const imageUrl = await this.imageService.uploadImageFromBuffer(
        file.buffer,
        file.originalname
      );

      const caption = typeof req.body.caption === "string" ? req.body.caption : undefined;
      const galleryImage = await this.galleryService.uploadImage(imageUrl, userJwt?.id, caption);
      res.status(201).json({
        message: "Image uploaded successfully",
        galleryImage: galleryImage,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getImages(req: Request, res: Response) {
    try {
      const authorId = req.query.author ? (req.query.author as string) : undefined;
      const images = await this.galleryService.getImages(authorId);
      res.status(200).json(images);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deleteImage(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      const image = await this.galleryService.findImageById(req.params.id);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }
      const authorId = image.author?.toString();
      if (userJwt.role !== "admin" && authorId !== userJwt.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      await this.galleryService.deleteImage(req.params.id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default GalleryController;
