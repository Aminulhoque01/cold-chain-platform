class AppError extends Error {
  public statusCode: number;
  public errors: unknown;

  constructor(
    message: string,
    statusCode = 500,
    errors: unknown = null
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;