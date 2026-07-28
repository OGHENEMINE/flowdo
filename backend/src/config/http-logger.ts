import express from "express";
import { pinoHttp, type Options } from "pino-http";
import { randomUUID } from "node:crypto";
import logger from "@/config/logger.js";

const ignoredAutoLogPaths = new Set(["/health", "/favicon.ico"]);

const resolveRequestId = (req: express.Request, res: express.Response) => {
  const requestId = (req.headers["x-request-id"] as string) || randomUUID();
  res.setHeader("x-request-id", requestId);
  return requestId;
};

const resolveLogLevel: Options["customLogLevel"] = (_req, res, err) => {
  if (err || res.statusCode >= 500) return "error";
  if (res.statusCode >= 400) return "warn";
  return "info";
};

const httpLogger = pinoHttp({
  logger,
  genReqId: resolveRequestId,
  customLogLevel: resolveLogLevel,
  autoLogging: {
    ignore: (req) => ignoredAutoLogPaths.has(req.url || ""),
  },
});

export default httpLogger;
