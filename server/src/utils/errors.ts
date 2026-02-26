export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function validationError(message: string): AppError {
  return new AppError(400, "VALIDATION_ERROR", message);
}

export function notFoundError(message: string): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function internalError(message: string): AppError {
  return new AppError(500, "INTERNAL_ERROR", message);
}
