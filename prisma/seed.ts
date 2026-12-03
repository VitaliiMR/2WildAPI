import "dotenv/config";
import bcrypt from "bcrypt";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client.js";

type UserSeed = {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
};
type GenreSeed = {
  id: number;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};
type PosterSeed = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  width: number;
  height: number;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
};
type RelationSeed = { genreId: number; posterId: number };
type CartlineSeed = {
  id: number;
  userId: number;
  posterId: number;
  quantity: number;
  createdAt: string;
};
type RatingSeed = {
  id: number;
  userId: number;
  posterId: number;
  numStars: number;
  createdAt: string;
};

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(path), "utf8")) as T;
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL must be set before seeding.");

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({ url: databaseUrl }),
});

async function main(): Promise<void> {
  const [users, genres, posters, relations, cartlines, ratings] = await Promise.all([
    loadJson<UserSeed[]>("JSONs/user.json"),
    loadJson<GenreSeed[]>("JSONs/genre.json"),
    loadJson<PosterSeed[]>("JSONs/poster.json"),
    loadJson<RelationSeed[]>("JSONs/genrePosterRel.json"),
    loadJson<CartlineSeed[]>("prisma/data/cartlines.json"),
    loadJson<RatingSeed[]>("prisma/data/userRatings.json"),
  ]);
  const hashedUsers = await Promise.all(
    users.map(async (user) => ({
      ...user,
      email: user.email.toLowerCase(),
      password: await bcrypt.hash(user.password, 12),
    })),
  );

  await prisma.$transaction(async (transaction) => {
    for (const user of hashedUsers) {
      await transaction.user.upsert({
        where: { id: user.id },
        update: {
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          password: user.password,
          role: user.role,
          isActive: user.isActive,
        },
        create: user,
      });
    }

    for (const genre of genres) {
      await transaction.genre.upsert({
        where: { id: genre.id },
        update: {
          title: genre.title,
          slug: genre.slug,
          createdAt: new Date(genre.createdAt),
          updatedAt: new Date(genre.updatedAt),
        },
        create: {
          ...genre,
          createdAt: new Date(genre.createdAt),
          updatedAt: new Date(genre.updatedAt),
        },
      });
    }

    for (const poster of posters) {
      await transaction.poster.upsert({
        where: { id: poster.id },
        update: {
          name: poster.name,
          slug: poster.slug,
          description: poster.description,
          image: poster.image,
          width: poster.width,
          height: poster.height,
          price: poster.price,
          stock: poster.stock,
          createdAt: new Date(poster.createdAt),
          updatedAt: new Date(poster.updatedAt),
        },
        create: {
          ...poster,
          createdAt: new Date(poster.createdAt),
          updatedAt: new Date(poster.updatedAt),
        },
      });
    }

    for (const relation of relations) {
      await transaction.genrePosterRel.upsert({
        where: {
          genreId_posterId: {
            genreId: relation.genreId,
            posterId: relation.posterId,
          },
        },
        update: {},
        create: relation,
      });
    }

    for (const cartline of cartlines) {
      await transaction.cartline.upsert({
        where: { id: cartline.id },
        update: {
          userId: cartline.userId,
          posterId: cartline.posterId,
          quantity: cartline.quantity,
          createdAt: new Date(cartline.createdAt),
        },
        create: { ...cartline, createdAt: new Date(cartline.createdAt) },
      });
    }

    for (const rating of ratings) {
      await transaction.userRating.upsert({
        where: { id: rating.id },
        update: {
          userId: rating.userId,
          posterId: rating.posterId,
          numStars: rating.numStars,
          createdAt: new Date(rating.createdAt),
        },
        create: { ...rating, createdAt: new Date(rating.createdAt) },
      });
    }
  }, { timeout: 120_000 });

  console.log(
    `Seeded ${users.length} users, ${genres.length} genres, ${posters.length} posters, ` +
      `${relations.length} genre links, ${cartlines.length} cartlines and ${ratings.length} ratings.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Database seeding failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
