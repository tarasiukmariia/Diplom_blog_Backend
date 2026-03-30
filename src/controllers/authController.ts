import { Request, Response } from "express";
import { AuthService } from "../services/authService";

class AuthController {
  constructor(private userService: AuthService) {}

  async register(req: Request, res: Response) {
    try {
      const { username, email, password, role } = req.body;
      const user = await this.userService.registerUser(
        username,
        email,
        password,
        role
      );
      res.status(201).json({ message: "User registered successfully", user });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const { token, refreshToken, role } = await this.userService.loginUser(
        email,
        password
      );

      res
        .cookie("refreshToken", refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          path: "/api/auth/refresh",
        })
        .status(200)
        .json({ message: "Login successful", token, role });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const decodedUser = req.user as { id: string; email: string; role: string };
      const userPayload = {
        id: decodedUser.id,
        email: decodedUser.email,
        role: decodedUser.role,
      };

      const accessToken = this.userService.generateAccessToken(userPayload);
      const refreshToken = this.userService.generateRefreshToken(userPayload);

      res
        .cookie("refreshToken", refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          path: "/api/auth/refresh",
        })
        .status(200)
        .json({ accessToken });
    } catch (error) {
      res.status(500).json({ message: "Failed to refresh tokens" });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      res
        .clearCookie("refreshToken", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          path: "/api/auth/refresh",
        })
        .status(200)
        .json({ message: "Logged out successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to log out" });
    }
  }
}

export default AuthController;
