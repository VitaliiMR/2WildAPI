import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  parseId,
  rejectUnknownFields,
  requiredNumber,
} from "../utils/validation.js";

const relationInclude = { genre: true, poster: true } as const;

export async function getGenrePosterRels(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.genrePosterRel.findMany({ include: relationInclude }));
}

export async function getGenrePosterRel(request: Request, response: Response): Promise<void> {
  const genreId = parseId(request.params.genreId ?? "", "genreId");
  const posterId = parseId(request.params.posterId ?? "", "posterId");
  const relation = await prisma.genrePosterRel.findUnique({
    where: { genreId_posterId: { genreId, posterId } },
    include: relationInclude,
  });
  if (!relation) throw new HttpError(404, "Genre-poster relation not found.");
  response.json(relation);
}

export async function createGenrePosterRel(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["genreId", "posterId"]);
  response.status(201).json(await prisma.genrePosterRel.create({
    data: {
      genreId: requiredNumber(body.genreId, "genreId", { integer: true, min: 1 }),
      posterId: requiredNumber(body.posterId, "posterId", { integer: true, min: 1 }),
    },
    include: relationInclude,
  }));
}

export async function updateGenrePosterRel(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["genreId", "posterId"]);
  const oldGenreId = parseId(request.params.genreId ?? "", "genreId");
  const oldPosterId = parseId(request.params.posterId ?? "", "posterId");
  const data: { genreId?: number; posterId?: number } = {};
  if (body.genreId !== undefined) {
    data.genreId = requiredNumber(body.genreId, "genreId", { integer: true, min: 1 });
  }
  if (body.posterId !== undefined) {
    data.posterId = requiredNumber(body.posterId, "posterId", { integer: true, min: 1 });
  }
  if (Object.keys(data).length === 0) {
    throw new HttpError(400, "Provide at least one relation field to update.");
  }
  response.json(await prisma.genrePosterRel.update({
    where: { genreId_posterId: { genreId: oldGenreId, posterId: oldPosterId } },
    data,
    include: relationInclude,
  }));
}

export async function deleteGenrePosterRel(request: Request, response: Response): Promise<void> {
  await prisma.genrePosterRel.delete({
    where: {
      genreId_posterId: {
        genreId: parseId(request.params.genreId ?? "", "genreId"),
        posterId: parseId(request.params.posterId ?? "", "posterId"),
      },
    },
  });
  response.status(204).end();
}
