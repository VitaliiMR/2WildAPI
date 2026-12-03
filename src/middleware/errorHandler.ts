import type { ErrorRequestHandler } from "express";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../errors/HttpError.js";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      response.status(404).json({ error: "Resource not found." });
      return;
    }
    if (error.code === "P2002") {
      response.status(409).json({ error: "A resource with that value already exists." });
      return;
    }
    if (error.code === "P2003" || error.code === "P2014") {
      response.status(409).json({ error: "The change conflicts with related records." });
      return;
    }
  }

  if (error instanceof SyntaxError && "body" in error) {
    response.status(400).json({ error: "Request body contains invalid JSON." });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "An unexpected server error occurred." });
};
