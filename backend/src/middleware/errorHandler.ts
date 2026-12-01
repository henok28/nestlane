import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { Prisma } from "../../generated/prisma/client";
import { env } from "../config/env";

export const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Here i included res.headerSent -> the reason for that is that for a continous file uploads or some operations are kind of streams and server always first send a status code and a header and the body envelop later so if their is an error in mid we will loose that cuz we cant go back and see the status code since it was sent once in the bgingning so i have to check if res.headerSent boolean and handle accordingly
  if (res.headersSent) return next(err);

  let error = err;
  if (err instanceof ZodError) {
    const formattedDetails = err.issues.map((issue) => ({
      field: issue.path.join(".") || "root",
      message: issue.message,
    }));
    error = new AppError(
      "Validation Failed",
      400,
      "VALIDATION_ERROR",
      formattedDetails,
    );
  }
  if (err instanceof SyntaxError && "body" in err) {
    error = new AppError("Invalid JSON payload", 400, "INVALID_JSON");
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const code = err.code;

    if (code === "P2002") {
      // const target = err.meta?.target;
      // `Duplicate Values for fields:  ${Array.isArray(target) ? target.join(", ") : target}`,
      error = new AppError(
        `A record with these unique details already exists`,
        409,
        "DUPLICATE_RESOURCE",
      );
    }
    if (code === "P2025") {
      error = new AppError(`Record Not Found`, 404, "NOT_FOUND");
    }

    if (code === "P2003") {
      error = new AppError(
        "The record you are referencing does not exist",
        400,
        "FOREIGN_KEY_VIOLATION",
      );
    }
  }

  if (env.NODE_ENV === "development") {
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : "Internal Server Error";

    return res.status(statusCode).json({
      success: false,
      error: {
        ...(error instanceof AppError &&
          error.code != undefined && { code: error.code }),

        message,
        ...(error instanceof AppError &&
          error.details !== undefined && { details: error.details }),

        ...(error instanceof Error && { stack: error.stack }),
      },
    });
  }

  if (error instanceof AppError && error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        ...(error.code !== undefined && { code: error.code }),
        message: error.message,
        ...(error.details !== undefined && { details: error.details }),
      },
    });
  }

  console.error("UNEXPECTED ERROR: ", error);

  return res.status(500).json({
    success: false,
    error: {
      message: "Internal server error",
    },
  });
};
