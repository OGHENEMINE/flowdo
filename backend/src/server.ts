import express from "express";
import cors from "cors";
import logger from "@/config/logger.js";
import cookieParser from "cookie-parser";
import { connectDB, disconnectDB } from "@/config/db.js";
import {
  GlobalErrorHandler,
  notFoundHandler,
} from "@/middleware/error.middleware.js";
import httpLogger from "./config/http-logger.js";
import appRouter from "./routes/v1/index.js";

const app = express();
const PORT = process.env.PORT;

let server: ReturnType<typeof app.listen> | null = null;

const shutdown = async (reason: string, exitCode: number) => {
  logger.info({ reason }, "Shutting down");

  if (server) {
    server.close(async (error) => {
      if (error) {
        logger.error({ err: error }, "HTTP server close failed");
        process.exit(1);
      }
      await disconnectDB();
      process.exit(exitCode);
    });
    return;
  }

  await disconnectDB();
  process.exit(exitCode);
};

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
    exposedHeaders: ["Authorization"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(httpLogger);
app.use("/v1", appRouter);
app.use(notFoundHandler);
app.use(GlobalErrorHandler);

const startServer = async () => {
  await connectDB();
  server = app.listen(PORT, () => {
    logger.info({ port: PORT }, "Server is running");
  });
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM", 0);
});

process.on("SIGINT", () => {
  void shutdown("SIGINT", 0);
});

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled promise rejection");
  void shutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");
  void shutdown("uncaughtException", 1);
});

startServer().catch((error) => {
  logger.fatal({ err: error }, "Server startup failed");
  process.exit(1);
});
