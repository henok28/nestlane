import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { Prisma } from "../../generated/prisma/client";

export const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let error = err;
  if (err instanceof ZodError) {
    const filtteredDetails = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    error = new AppError("Validation Failed", 400, filtteredDetails);
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const code = err.code;
    const target = err.meta?.target;

    if (code === "P2002") {
      error = new AppError(
        `Duplicate Values for fields:  ${Array.isArray(target) ? target.join(", ") : target}`,
        409,
      );
    } else if (err.code === "P2025") {
      error = new AppError(`Record Not Found`, 404);
    }
  } else {
    error = new AppError("Internal server issue, Please try again later", 500);
  }

  if(error instanceof AppError){
    error.
  }
};
