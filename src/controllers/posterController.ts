import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  ensureNonEmptyUpdate,
  optionalIntegerArray,
  optionalNumber,
  optionalString,
  parseId,
  rejectUnknownFields,
  requiredNumber,
  requiredString,
} from "../utils/validation.js";

const posterInclude = { genrePosterRels: { include: { genre: true } } } as const;
const posterFields = [
  "name", "slug", "description", "image", "width", "height", "price", "stock",
] as const;
const posterBodyFields = [...posterFields, "genreIds"];

function posterCreateData(body: Record<string, unknown>) {
  return {
    name: requiredString(body.name, "name"),
    slug: requiredString(body.slug, "slug"),
    description: requiredString(body.description, "description"),
    image: requiredString(body.image, "image"),
    width: requiredNumber(body.width, "width", { integer: true, min: 1 }),
    height: requiredNumber(body.height, "height", { integer: true, min: 1 }),
    price: requiredNumber(body.price, "price", { min: 0 }),
    stock: requiredNumber(body.stock, "stock", { integer: true, min: 0 }),
  };
}

export async function getPosters(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.poster.findMany({ include: posterInclude }));
}

export async function getPoster(request: Request, response: Response): Promise<void> {
  const poster = await prisma.poster.findUnique({
    where: { id: parseId(request.params.id ?? "") },
    include: posterInclude,
  });
  if (!poster) throw new HttpError(404, "Poster not found.");
  response.json(poster);
}

export async function createPoster(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, posterBodyFields);
  const genreIds = optionalIntegerArray(body, "genreIds");
  const poster = await prisma.poster.create({
    data: {
      ...posterCreateData(body),
      ...(genreIds === undefined ? {} : {
        genrePosterRels: {
          create: genreIds.map((genreId) => ({ genre: { connect: { id: genreId } } })),
        },
      }),
    },
    include: posterInclude,
  });
  response.status(201).json(poster);
}

export async function updatePoster(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, posterBodyFields);
  const data: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    width?: number;
    height?: number;
    price?: number;
    stock?: number;
  } = {};

  for (const field of posterFields) {
    if (field === "name" || field === "slug" || field === "description" || field === "image") {
      const value = optionalString(body, field);
      if (value !== undefined) data[field] = requiredString(value, field);
    } else {
      const options = field === "price"
        ? { min: 0 }
        : { integer: true, min: field === "stock" ? 0 : 1 };
      const value = optionalNumber(body, field, options);
      if (value !== undefined) data[field] = value;
    }
  }

  const genreIds = optionalIntegerArray(body, "genreIds");
  ensureNonEmptyUpdate({ ...data, ...(genreIds === undefined ? {} : { genreIds }) });
  const poster = await prisma.poster.update({
    where: { id: parseId(request.params.id ?? "") },
    data: {
      ...data,
      ...(genreIds === undefined ? {} : {
        genrePosterRels: {
          deleteMany: {},
          create: genreIds.map((genreId) => ({ genre: { connect: { id: genreId } } })),
        },
      }),
    },
    include: posterInclude,
  });
  response.json(poster);
}

export async function deletePoster(request: Request, response: Response): Promise<void> {
  await prisma.poster.delete({ where: { id: parseId(request.params.id ?? "") } });
  response.status(204).end();
}
