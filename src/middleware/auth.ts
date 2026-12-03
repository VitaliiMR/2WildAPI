import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";

declare global {
  namespace Express {
    interface Request {
      auth?: { userId: number; role: string };
    }
  }
}

export async function authenticate(
  request: Request,
  _response: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = request.header("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    next(new HttpError(401, "A bearer access token is required."));
    return;
  }

  let decoded: JwtPayload;
  try {
    const verified = jwt.verify(
      authorization.slice("Bearer ".length),
      config.jwtSecret,
    );
    if (typeof verified === "string" || typeof verified.sub !== "string") {
      throw new HttpError(401, "Invalid access token.");
    }
    decoded = verified;
  } catch (error) {
    if (error instanceof HttpError) {
      next(error);
      return;
    }
    next(new HttpError(401, "Invalid or expired access token."));
    return;
  }

  const userId = Number(decoded.sub);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    next(new HttpError(401, "Invalid access token."));
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user?.isActive) {
    next(new HttpError(401, "The account is inactive or no longer exists."));
    return;
  }

  request.auth = { userId: user.id, role: user.role };
  next();
}

export function requireAdmin(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (request.auth?.role !== "ADMIN") {
    next(new HttpError(403, "Administrator role is required."));
    return;
  }
  next();
}
