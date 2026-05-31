import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Request } from "express";
import User, { IUser } from "../models/userModel";

const ACCESS_SECRET = process.env.ACCESS_SECRET || "access_secret";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "refresh_secret";
const ACCESS_EXPIRATION = process.env.ACCESS_EXPIRATION || "15m";
const REFRESH_EXPIRATION = process.env.REFRESH_EXPIRATION || "7d";

export class AuthService {
  async registerUser(
    username: string,
    email: string,
    password: string,
    role: "admin" | "writer" | "reader" = "reader",
  ): Promise<IUser> {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword, role });
    return await user.save();
  }

  async loginUser(
    email: string,
    password: string,
  ): Promise<{ token: string; refreshToken: string; role: string }> {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    const payload = { id: user._id, email: user.email, role: user.role };
    const token = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    return { token, refreshToken, role: user.role };
  }

  generateAccessToken(payload: object): string {
    const { exp, ...rest } = payload as { exp?: number } & object;
    return jwt.sign(rest, ACCESS_SECRET, {
      expiresIn: ACCESS_EXPIRATION as jwt.SignOptions["expiresIn"],
    });
  }

  generateRefreshToken(payload: object): string {
    const { exp, ...rest } = payload as { exp?: number } & object;
    return jwt.sign(rest, REFRESH_SECRET, {
      expiresIn: REFRESH_EXPIRATION as jwt.SignOptions["expiresIn"],
    });
  }

  verifyToken(token: string, secret: string): JwtPayload | null {
    try {
      return jwt.verify(token, secret) as JwtPayload;
    } catch {
      return null;
    }
  }

  extractRefreshToken(req: Request): string | null {
    return req.cookies?.refreshToken || null;
  }
}
