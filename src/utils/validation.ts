import type { Request } from "express";
import { HttpError } from "../errors/HttpError.js";

export function bodyObject(request: Request): Record<string, unknown> {
  if (
    request.body === null ||
    typeof request.body !== "object" ||
    Array.isArray(request.body)
  ) {
    throw new HttpError(400, "Request body must be a JSON object.");
  }
  return request.body as Record<string, unknown>;
}

export function rejectUnknownFields(
  body: Record<string, unknown>,
  allowed: string[],
): void {
  const unknown = Object.keys(body).filter((key) => !allowed.includes(key));
  if (unknown.length > 0) {
    throw new HttpError(400, `Unknown field(s): ${unknown.join(", ")}.`);
  }
}

export function requiredString(
  value: unknown,
  field: string,
  options: { maxLength?: number } = {},
): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new HttpError(400, `${field} must be a non-empty string.`);
  }
  const result = value.trim();
  if (options.maxLength !== undefined && result.length > options.maxLength) {
    throw new HttpError(400, `${field} has an invalid length.`);
  }
  return result;
}

export function requiredPassword(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new HttpError(400, "password must be a non-empty string.");
  }
  return value;
}

export function requiredNumber(
  value: unknown,
  field: string,
  options: { integer?: boolean; min?: number; max?: number } = {},
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    (options.integer && !Number.isInteger(value)) ||
    (options.min !== undefined && value < options.min) ||
    (options.max !== undefined && value > options.max)
  ) {
    throw new HttpError(400, `${field} must be a valid number.`);
  }
  return value;
}

export function optionalString(
  body: Record<string, unknown>,
  field: string,
  options: { maxLength?: number } = {},
): string | undefined {
  if (body[field] === undefined) return undefined;
  if (typeof body[field] !== "string") {
    throw new HttpError(400, `${field} must be a string.`);
  }
  const value = body[field].trim();
  if (options.maxLength !== undefined && value.length > options.maxLength) {
    throw new HttpError(400, `${field} has an invalid length.`);
  }
  return value;
}

export function optionalNumber(
  body: Record<string, unknown>,
  field: string,
  options: { integer?: boolean; min?: number; max?: number } = {},
): number | undefined {
  if (body[field] === undefined) return undefined;
  return requiredNumber(body[field], field, options);
}

export function optionalBoolean(
  body: Record<string, unknown>,
  field: string,
): boolean | undefined {
  if (body[field] === undefined) return undefined;
  if (typeof body[field] !== "boolean") {
    throw new HttpError(400, `${field} must be a boolean.`);
  }
  return body[field];
}

export function optionalIntegerArray(
  body: Record<string, unknown>,
  field: string,
): number[] | undefined {
  if (body[field] === undefined) return undefined;
  if (
    !Array.isArray(body[field]) ||
    body[field].some((value) => !Number.isInteger(value) || value <= 0)
  ) {
    throw new HttpError(400, `${field} must be an array of positive integers.`);
  }
  return body[field] as number[];
}

export function parseId(value: unknown, field = "id"): number {
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a positive integer.`);
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new HttpError(400, `${field} must be a positive integer.`);
  }
  return id;
}

export function ensureNonEmptyUpdate(data: Record<string, unknown>): void {
  if (Object.keys(data).length === 0) {
    throw new HttpError(400, "Provide at least one field to update.");
  }
}
