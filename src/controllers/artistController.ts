import { Request, Response } from "express";
import ArtistService from "../services/artistService";
import { ImageService } from "../services/imageService";

class ArtistController {
  constructor(
    private artistService: ArtistService,
    private imageService: ImageService
  ) {}

  async getArtists(req: Request, res: Response) {
    try {
      const artists = await this.artistService.getArtists();
      res.status(200).json(artists);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getArtistById(req: Request, res: Response) {
    try {
      const artist = await this.artistService.getArtistById(req.params.id);
      if (!artist) {
        return res.status(404).json({ message: "User not found" });
      }
      res.status(200).json(artist);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updateMyProfile(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { bio, avatar, specializations, socialLinks } = req.body;

      let avatarUrl: string | undefined = avatar;

      if (req.file) {
        avatarUrl = await this.imageService.uploadImageFromBuffer(
          req.file.buffer,
          req.file.originalname
        );
      }

      const updated = await this.artistService.updateArtistProfile(userJwt.id, {
        bio,
        avatar: avatarUrl,
        specializations,
        socialLinks,
      });

      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json(updated);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default ArtistController;
