import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../errors/HttpError.js";
import {
  bodyObject,
  requiredPassword,
  requiredString,
} from "../utils/validation.js";

export async function login(request: Request, response: Response): Promise<void> {
  const body = bodyObject(request);
  const email = requiredString(body.email, "email").toLowerCase();
  const password = requiredPassword(body.password);
  const user = await prisma.user.findFirst({ where: { email } });

  if (
    !user ||
    !user.isActive ||
    !(await bcrypt.compare(password, user.password))
  ) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const accessToken = jwt.sign(
    { role: user.role },
    config.jwtSecret,
    { subject: String(user.id), expiresIn: "1h" },
  );
  response.json({
    accessToken,
    tokenType: "Bearer",
    expiresIn: 3600,
    user: {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
}
