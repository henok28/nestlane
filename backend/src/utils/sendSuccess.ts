import { Response } from "express";

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode: number = 200,
) => {
  res.status(statusCode).json({
    success: true,
    data,
  });
};

// export const sendFaiure = (
//   res: Response,
//   message: string,
//   statusCode: number = 500,
// ) => {
//   res.status(statusCode).json({
//     success: false,
//     message,
//   });
// };
