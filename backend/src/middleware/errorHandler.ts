import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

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
  }
};
