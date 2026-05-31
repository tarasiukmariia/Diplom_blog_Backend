import { Request, Response } from "express";
import { UserService } from "../services/userService";
import { ImageService } from "../services/imageService";

class UserController {
  constructor(
    private userService: UserService,
    private imageService: ImageService
  ) {}

  async getUser(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      if (userJwt.role !== "admin" && userJwt.id !== req.params.id) {
        return res
          .status(403)
          .json({ message: "Access denied: insufficient permissions" });
      }
      const user = await this.userService.findUser(req.params.id);
      if (user) {
        res.status(200).json(user);
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updateUser(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      if (userJwt.role !== "admin" && userJwt.id !== req.params.id) {
        return res
          .status(403)
          .json({ message: "Access denied: insufficient permissions" });
      }
      const updatedUser = await this.userService.updateUser(
        req.params.id,
        req.body
      );
      if (updatedUser) {
        res.status(200).json(updatedUser);
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deleteUser(req: Request, res: Response) {
    const userJwt = req.user as { id?: string; role?: string };
    if (userJwt.role !== "admin" && userJwt.id !== req.params.id) {
      return res
        .status(403)
        .json({ message: "Access denied: insufficient permissions" });
    }
    try {
      const result = await this.userService.removeUser(req.params.id);
      if (result) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getMe(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      if (!userJwt?.id) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const user = await this.userService.findUser(userJwt.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        specializations: user.specializations,
        socialLinks: user.socialLinks,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updateMyAvatar(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      if (!userJwt?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Avatar file is required" });
      }

      const avatarUrl = await this.imageService.uploadImageFromBuffer(
        req.file.buffer,
        req.file.originalname
      );
      const user = await this.userService.updateAvatar(userJwt.id, avatarUrl);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        specializations: user.specializations,
        socialLinks: user.socialLinks,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default UserController;
