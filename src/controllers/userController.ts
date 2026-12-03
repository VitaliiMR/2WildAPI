import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  ensureNonEmptyUpdate,
  optionalBoolean,
  optionalString,
  parseId,
  requiredPassword,
  rejectUnknownFields,
  requiredString,
} from "../utils/validation.js";

const publicUserSelect = {
  id: true,
  firstname: true,
  lastname: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

export async function getUsers(_request: Request, response: Response): Promise<void> {
  response.json(await prisma.user.findMany({ select: publicUserSelect }));
}

export async function getUser(request: Request, response: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: parseId(request.params.id ?? "") },
    select: publicUserSelect,
  });
  if (!user) throw new HttpError(404, "User not found.");
  response.json(user);
}

export async function createUser(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["firstname", "lastname", "email", "password", "role", "isActive"]);
  const role = body.role === undefined ? "USER" : requiredString(body.role, "role");
  if (role !== "USER" && role !== "ADMIN") {
    throw new HttpError(400, "role must be USER or ADMIN.");
  }

  const user = await prisma.user.create({
    data: {
      firstname: requiredString(body.firstname, "firstname"),
      lastname: requiredString(body.lastname, "lastname"),
      email: requiredString(body.email, "email").toLowerCase(),
      password: await bcrypt.hash(requiredPassword(body.password), 12),
      role,
      isActive: body.isActive === undefined ? true : optionalBoolean(body, "isActive")!,
    },
    select: publicUserSelect,
  });
  response.status(201).json(user);
}

export async function updateUser(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  rejectUnknownFields(body, ["firstname", "lastname", "email", "password", "role", "isActive"]);

  const data: {
    firstname?: string;
    lastname?: string;
    email?: string;
    password?: string;
    role?: string;
    isActive?: boolean;
  } = {};
  const firstname = optionalString(body, "firstname");
  const lastname = optionalString(body, "lastname");
  const email = optionalString(body, "email");
  const password = body.password === undefined ? undefined : requiredPassword(body.password);
  const role = optionalString(body, "role");
  const isActive = optionalBoolean(body, "isActive");

  if (firstname !== undefined) data.firstname = requiredString(firstname, "firstname");
  if (lastname !== undefined) data.lastname = lastname;
  if (email !== undefined) data.email = requiredString(email, "email").toLowerCase();
  if (password !== undefined) data.password = await bcrypt.hash(password, 12);
  if (role !== undefined) {
    if (role !== "USER" && role !== "ADMIN") {
      throw new HttpError(400, "role must be USER or ADMIN.");
    }
    data.role = role;
  }
  if (isActive !== undefined) data.isActive = isActive;
  ensureNonEmptyUpdate(data);

  const user = await prisma.user.update({
    where: { id: parseId(request.params.id ?? "") },
    data,
    select: publicUserSelect,
  });
  response.json(user);
}

export async function deleteUser(request: Request, response: Response): Promise<void> {
  await prisma.user.delete({ where: { id: parseId(request.params.id ?? "") } });
  response.status(204).end();
}
