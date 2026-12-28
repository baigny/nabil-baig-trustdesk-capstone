import type { ErrorRequestHandler } from "express";
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export function publicError(error: unknown) {
  if (error instanceof AppError) return error;
  if (error && typeof error === "object" && "type" in error) {
    switch (error.type) {
      case "entity.parse.failed":
        return new AppError(400, "INVALID_JSON", "Invalid JSON");
      case "entity.too.large":
        return new AppError(413, "PAYLOAD_TOO_LARGE", "Payload too large");
      case "charset.unsupported":
      case "encoding.unsupported":
        return new AppError(
          415,
          "UNSUPPORTED_ENCODING",
          "Unsupported encoding",
        );
    }
  }
  return new AppError(500, "INTERNAL_ERROR", "Internal server error");
}
export const handleError: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const problem = publicError(error);
  if (problem.status === 500) req.log.error({ err: error }, "Request failed");
  res
    .status(problem.status)
    .json({ error: { code: problem.code, message: problem.message } });
};
export function success<T>(data: T) {
  return { data };
}
