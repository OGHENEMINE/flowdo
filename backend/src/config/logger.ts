import pino, { type LoggerOptions } from "pino";

const env = process.env.NODE_ENV ?? "development";
const isProduction = env === "production";
const isTest = env === "test";

const options: LoggerOptions = {
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  enabled: !isTest,
  base: {
    service: "flowdo-backend",
    env,
  },
  redact: {
    paths: [
      "password",
      "token",
      "accessToken",
      "refreshToken",
      "authorization",
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.token",
    ],
    remove: true,
  },
};

if (!isProduction && !isTest) {
  options.transport = {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:standard",
      ignore: "pid,hostname",
    },
  };
}

export const logger = pino(options);
export type AppLogger = typeof logger;

export const withContext = (context: Record<string, unknown>) => logger.child(context);

export default logger;