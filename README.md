# Wallywood API

A REST API for the Wallywood poster shop, built with Node.js, TypeScript, Express 5, Prisma 7 and SQLite. The code is organized as MVC: routes map HTTP requests to controllers, and controllers use Prisma models to access the database.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Set `JWT_SECRET` in `.env` to a private, random value before starting the API. Generate one with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The default `DATABASE_URL` in `.env.example` uses the local SQLite file `dev.db`. The schema and initial migration are in `prisma/`.

```powershell
npx prisma migrate dev
npx prisma generate
npm run seed
npm run dev
```

The API starts at `http://localhost:3000`. To make a production build, run `npm run build` and then `npm start`.

## Database and seeding

Prisma models cover `User`, `Poster`, `Genre`, `Cartline`, `UserRating` and the composite-key join model `GenrePosterRel`, including the relations in the SQL diagram.

The seed reads the four supplied files from `JSONs/` and the added `prisma/data/cartlines.json` and `prisma/data/userRatings.json`. It upserts rows by their IDs so it can be re-run, and bcrypt-hashes user passwords before storing them.

The supplied development admin account is:

- Email: `info@webudvikler.dk`
- Password: `password`

This is demonstration data only. Change or remove the account and use a private `JWT_SECRET` before deploying anywhere.

## Authentication and authorization

`POST /api/auth/login` accepts an email and password and returns a one-hour JWT access token. Send it on protected write requests as:

```http
Authorization: Bearer <accessToken>
```

All create, update and delete endpoints require an authenticated user with the `ADMIN` role. Public GET endpoints do not require a token. Passwords are never returned by user endpoints. Refresh tokens are not implemented.

## API routes

All routes are prefixed with `/api`. Collection and item GET endpoints are public; POST, PUT and DELETE require an admin token.

| Resource | Collection | Item |
|---|---|---|
| Auth | `POST /auth/login` | — |
| Users | `GET, POST /users` | `GET, PUT, DELETE /users/:id` |
| Posters | `GET, POST /posters` | `GET, PUT, DELETE /posters/:id` |
| Genres | `GET, POST /genres` | `GET, PUT, DELETE /genres/:id` |
| Cartlines | `GET, POST /cartlines` | `GET, PUT, DELETE /cartlines/:id` |
| User ratings | `GET, POST /user-ratings` | `GET, PUT, DELETE /user-ratings/:id` |
| Genre-poster links | `GET, POST /genre-poster-rels` | `GET, PUT, DELETE /genre-poster-rels/:genreId/:posterId` |
| Health | `GET /health` | — |

Poster create/update accepts an optional `genreIds` array to manage its genre relations. Validation failures return `400`; missing records return `404`; authorization errors return `401` or `403`; database relation/uniqueness conflicts return `409`.

## Postman

Import [`postman/Wallywood.postman_collection.json`](./postman/Wallywood.postman_collection.json) into Postman. It has folders for authentication and each CRUD resource. Run **Login as admin** first; the collection saves the returned token to its `token` variable for subsequent write requests. Change the collection variables if the API runs on a different host or port.

To publish hosted Postman documentation, import this collection into your Postman workspace and use **View complete documentation** / **Publish**. This repository includes the portable collection but does not contain a hosted Postman URL.
