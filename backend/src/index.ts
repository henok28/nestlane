import express from "express";
import cors from "cors";

// 1. Register sync crash net & load validated env first

//
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...", err);
  process.exit(1);
});

//
import { env } from "./config/env";
import { AppError } from "./utils/AppError";
import { globalErrorHandler } from "./middleware/errorHandler";
import { sendSuccess } from "./utils/sendSuccess";

const app = express();

// 2. Standard pre-route middleware
app.use(cors());
app.use(express.json());

// 3. Routes (standardized JSON envelope)
app.get("/health", (req, res) =>
  sendSuccess(res, { status: "ok", service: "Nestlane API" }),
);

// 4.  Catching all the 404 request it has to be at last like after all the validations
app.use((req, res, next) => {
  next(
    new AppError(
      `Cannot find ${req.originalUrl} on this server`,
      404,
      "ROUTE_NOT_FOUND",
    ),
  );
});

// 5. Global Error Handler (MUST be the very last middleware mounted on `app`)
app.use(globalErrorHandler);

const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

// 6.  Catching un-handeled rejections
process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION! Shutting down gracefully...", reason);
  server.close(() => {
    process.exit(1);
  });
});
