import { BadRequestError } from "@/errors/app.error.js";
import { Request, Response, NextFunction, RequestHandler } from "express";
import z from "zod";

// The return type keeps every Request generic open on purpose. Annotated as a
// plain handler, this middleware pins a route's inferred params/query to the
// Express defaults, and a controller that declares its own validated shapes is
// then rejected at registration. This middleware never reads those generics.
export const validateRequest = (schemas: {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}): RequestHandler<any, any, any, any> => {
  return (req: Request, _res: Response, next: NextFunction) => {
    // validate body
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        const message = result.error?.issues.map((e) => e.message).join(", ");
        return next(new BadRequestError(message));
      }
      req.body = result.data;
    }

    // validate query
    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        const message = result.error?.issues.map((e) => e.message).join(", ");
        return next(new BadRequestError(message));
      }
      // Express 5 exposes req.query as a getter-only prototype property that
      // re-parses on every access, so `req.query = ...` throws and Object.assign
      // is discarded. Shadowing it with an own property is what sticks.
      Object.defineProperty(req, "query", {
        value: result.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }

    // validate params
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        const message = result.error?.issues.map((e) => e.message).join(", ");
        return next(new BadRequestError(message));
      }
      req.params = result.data as Request["params"];
    }
    next();
  };
};
