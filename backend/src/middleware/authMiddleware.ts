import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { AuthService, DecodedToken } from "../services/authService";
import { prisma } from "../lib/prisma";

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    let token: string | undefined;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token && req.cookies?.jwt) token = req.cookies.jwt;

    if (!token) {
      return next(
        new AppError(
          "You are not logged in, Please login to get access",
          401,
          "UNAUTHENTICATED",
        ),
      );
    }

    // Token validity
    let decoded: DecodedToken;

    try {
      decoded = AuthService.verifyToken(token);
    } catch (error: any) {
      if (error.name === "TokenExpiredError") {
        return next(
          new AppError(
            "Token expired, Please login again",
            401,
            "TOKEN_EXPIRED",
          ),
        );
      }

      return next(
        new AppError("Invalid token, Please login", 401, "INVALID_TOKEN"),
      );
    }

    // Checking the existance of the user
    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.id, isActive: true },
    });

    if (!currentUser || !currentUser.isActive)
      return next(
        new AppError(
          "The account that belongs to this user no longer exists",
          401,
          "USER_NOT_FOUND",
        ),
      );

    //  CHECKING IF THE USER CHANGED THE PASSWORD AFTER TOKEN HAS BEEN ISSUED
    if (currentUser.passwordChangedAt) {
      const passwordChanged = Math.floor(
        currentUser.passwordChangedAt.getTime() / 1000,
      );

      if (decoded.iat < passwordChanged) {
        return next(
          new AppError(
            "Password recently changed. Please log in again.",
            401,
            "TOKEN_INVALIDATED",
          ),
        );
      }

      // If all the abouve conditions passed stripping paswrodHash and attackeing it the req
      const { passwordHash, ...safeUser } = currentUser;
      req.user = safeUser;
      next();
    }
  } catch (error) {
    next(error);
  }
};
