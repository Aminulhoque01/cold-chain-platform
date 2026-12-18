
import { Request, Response, NextFunction, RequestHandler } from "express";

class IdempotencyController {
  validateIdempotencyKey: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const idempotencyKey = req.get("Idempotency-Key");

    if (!idempotencyKey) {
      res.status(400).json({
        success: false,
        message: "Idempotency-Key header is required",
      });
      return;
    }

    const key = idempotencyKey.trim();

    if (
      key.length < 8 ||
      key.length > 128 ||
      !/^[a-zA-Z0-9._:-]+$/.test(key)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid Idempotency-Key format",
      });
      return;
    }

    res.locals.idempotencyKey = key;

    next();
  };
}

export default new IdempotencyController();
