import { Request, Response } from "express";
import { ImageService } from "../services/imageService";

class ImageController {
  constructor(private imageService: ImageService) {}

  async uploadImage(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const buffer = req.file.buffer;
      const filename = req.file.originalname;

      const imageUrl = await this.imageService.uploadImageFromBuffer(buffer, filename);

      res.status(201).json({ imageUrl });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default ImageController;
