import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthService } from "../services/authService";

declare global {
  namespace Express {
    interface Request {
      user?: string | object;
    }
  }
}

const authService = new AuthService();

export const requireRole = (roles: Array<"admin" | "writer" | "reader">) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as { role?: string };
    if (
      !user ||
      !user.role ||
      !roles.includes(user.role as "admin" | "writer" | "reader")
    ) {
      return res
        .status(403)
        .json({ message: "Access denied: insufficient permissions" });
    }
    next();
  };
};

export const verifyAccessToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access token is missing or invalid" });
  }

  const decoded = authService.verifyToken(
    token,
    process.env.ACCESS_SECRET || "access_secret"
  );
  if (!decoded) {
    return res.status(403).json({ message: "Invalid or expired access token" });
  }

  req.user = decoded;
  next();
};

export const optionalVerifyAccessToken = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return next();
  }

  const decoded = authService.verifyToken(
    token,
    process.env.ACCESS_SECRET || "access_secret"
  );

  if (decoded) {
    req.user = decoded;
  }

  next();
};

export const handleRefreshToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const refreshToken = authService.extractRefreshToken(req);

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token is missing" });
  }

  const decoded = authService.verifyToken(
    refreshToken,
    process.env.REFRESH_SECRET || "refresh_secret"
  );
  if (!decoded) {
    return res
      .status(403)
      .json({ message: "Invalid or expired refresh token" });
  }

  req.user = decoded;
  next();
};
