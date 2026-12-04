Wallywood API

A REST API for the Wallywood poster shop, built with Node.js, TypeScript, Express 5, Prisma 7 and SQLite. The code is organized as MVC: routes map HTTP requests to controllers, and controllers use Prisma models to access the database.


Requirements


- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm


Setup


npx prisma migrate dev
npx prisma generate
npm run seed
npm run dev

