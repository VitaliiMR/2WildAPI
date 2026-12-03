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

const cartlineInclude = {
  user: { select: { id: true, email: true } },
  poster: true,
} as const;

export async function getCartlines(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.cartline.findMany({ include: cartlineInclude }));
}

export async function getCartline(request: Request, response: Response): Promise<void> {
  const cartline = await prisma.cartline.findUnique({
    where: { id: parseId(request.params.id ?? "") },
    include: cartlineInclude,
  });
  if (!cartline) throw new HttpError(404, "Cartline not found.");
  response.json(cartline);
}

export async function createCartline(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["userId", "posterId", "quantity"]);
  response.status(201).json(await prisma.cartline.create({
    data: {
      userId: requiredNumber(body.userId, "userId", { integer: true, min: 1 }),
      posterId: requiredNumber(body.posterId, "posterId", { integer: true, min: 1 }),
      quantity: requiredNumber(body.quantity, "quantity", { integer: true, min: 1 }),
    },
    include: cartlineInclude,
  }));
}

export async function updateCartline(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["userId", "posterId", "quantity"]);
  const data: { userId?: number; posterId?: number; quantity?: number } = {};
  const userId = optionalNumber(body, "userId", { integer: true, min: 1 });
  const posterId = optionalNumber(body, "posterId", { integer: true, min: 1 });
  const quantity = optionalNumber(body, "quantity", { integer: true, min: 1 });
  if (userId !== undefined) data.userId = userId;
  if (posterId !== undefined) data.posterId = posterId;
  if (quantity !== undefined) data.quantity = quantity;
  ensureNonEmptyUpdate(data);
  response.json(await prisma.cartline.update({
    where: { id: parseId(request.params.id ?? "") },
    data,
    include: cartlineInclude,
  }));
}

export async function deleteCartline(request: Request, response: Response): Promise<void> {
  await prisma.cartline.delete({ where: { id: parseId(request.params.id ?? "") } });
  response.status(204).end();
}
