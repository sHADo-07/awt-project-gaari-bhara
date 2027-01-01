import { Logger } from "@nestjs/common";
import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";

const logger = new Logger("HTTP");

/** Writes one line per request. It never writes the body, the token or the search text. */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const id = randomUUID();
  const start = Date.now();
  const path = req.originalUrl.split("?")[0];
  res.setHeader("X-Request-Id", id);

  res.on("finish", () => {
    logger.log(`${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms [${id}]`);
  });
  next();
}
