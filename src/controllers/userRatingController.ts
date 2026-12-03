import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  ensureNonEmptyUpdate,
  optionalNumber,
  parseId,
  rejectUnknownFields,
  requiredNumber,
} from "../utils/validation.js";

const ratingInclude = {
  user: { select: { id: true, email: true } },
  poster: true,
} as const;

export async function getUserRatings(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.userRating.findMany({ include: ratingInclude }));
}

export async function getUserRating(request: Request, response: Response): Promise<void> {
  const rating = await prisma.userRating.findUnique({
    where: { id: parseId(request.params.id ?? "") },
    include: ratingInclude,
  });
  if (!rating) throw new HttpError(404, "User rating not found.");
  response.json(rating);
}

export async function createUserRating(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["userId", "posterId", "numStars"]);
  response.status(201).json(await prisma.userRating.create({
    data: {
      userId: requiredNumber(body.userId, "userId", { integer: true, min: 1 }),
      posterId: requiredNumber(body.posterId, "posterId", { integer: true, min: 1 }),
      numStars: requiredNumber(body.numStars, "numStars", { integer: true, min: 1, max: 5 }),
    },
    include: ratingInclude,
  }));
}

export async function updateUserRating(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["userId", "posterId", "numStars"]);
  const data: { userId?: number; posterId?: number; numStars?: number } = {};
  const userId = optionalNumber(body, "userId", { integer: true, min: 1 });
  const posterId = optionalNumber(body, "posterId", { integer: true, min: 1 });
  const numStars = optionalNumber(body, "numStars", { integer: true, min: 1, max: 5 });
  if (userId !== undefined) data.userId = userId;
  if (posterId !== undefined) data.posterId = posterId;
  if (numStars !== undefined) data.numStars = numStars;
  ensureNonEmptyUpdate(data);
  response.json(await prisma.userRating.update({
    where: { id: parseId(request.params.id ?? "") },
    data,
    include: ratingInclude,
  }));
}

export async function deleteUserRating(request: Request, response: Response): Promise<void> {
  await prisma.userRating.delete({ where: { id: parseId(request.params.id ?? "") } });
  response.status(204).end();
}
