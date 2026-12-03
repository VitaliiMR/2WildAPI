import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  ensureNonEmptyUpdate,
  optionalString,
  parseId,
  rejectUnknownFields,
  requiredString,
} from "../utils/validation.js";

export async function getGenres(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.genre.findMany({
    include: { genrePosterRels: { include: { poster: true } } },
  }));
}

export async function getGenre(request: Request, response: Response): Promise<void> {
  const genre = await prisma.genre.findUnique({
    where: { id: parseId(request.params.id ?? "") },
    include: { genrePosterRels: { include: { poster: true } } },
  });
  if (!genre) throw new HttpError(404, "Genre not found.");
  response.json(genre);
}

export async function createGenre(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["title", "slug"]);
  const genre = await prisma.genre.create({
    data: {
      title: requiredString(body.title, "title"),
      slug: requiredString(body.slug, "slug"),
    },
  });
  response.status(201).json(genre);
}

export async function updateGenre(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["title", "slug"]);
  const title = optionalString(body, "title");
  const slug = optionalString(body, "slug");
  const data: { title?: string; slug?: string } = {};
  if (title !== undefined) data.title = requiredString(title, "title");
  if (slug !== undefined) data.slug = requiredString(slug, "slug");
  ensureNonEmptyUpdate(data);
  response.json(await prisma.genre.update({
    where: { id: parseId(request.params.id ?? "") },
    data,
  }));
}

export async function deleteGenre(request: Request, response: Response): Promise<void> {
  await prisma.genre.delete({ where: { id: parseId(request.params.id ?? "") } });
  response.status(204).end();
}
