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

      // uncomment when image upload is needed

      // const imageUrl = await this.imageService.uploadImageFromBuffer(
      //   file.buffer,
      //   file.originalname
      // );

      // const galleryImage = await this.galleryService.uploadImage(imageUrl);
      res
        .status(201)
        .json({
          message: "Image uploaded successfully",
          galleryImage: {} /*galleryImage*/,
        });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      res
        .status(500)
        .json({ message: "Failed to upload image", error: errorMessage });
    }
  }

  async getImages(req: Request, res: Response) {
    try {
      const images = await this.galleryService.getImages();
      res.status(200).json(images);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      res
        .status(500)
        .json({ message: "Failed to fetch images", error: errorMessage });
    }
  }
}

export default GalleryController;
