export class AppError extends Error {
  public readonly status: "fail" | "error";
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code?: string,
    public readonly details?: unknown,
    public isOperational: boolean = true,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
