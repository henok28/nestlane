import { Request, Response, NextFunction } from "express";
import { z } from "zod";

export const validate =
  (schema: z.ZodType) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // It uses the zod object that will be created to comparea and validate the req.body
      const parsedData = await schema.parseAsync(req.body);

      // Overwriting the req.body with the validated and parsed data
      req.body = parsedData;

      // finally returning it
      return next();
    } catch (error) {
      return next(error);
    }
  };
