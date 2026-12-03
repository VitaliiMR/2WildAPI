import { config } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import app from "./app.js";

const server = app.listen(config.port, () => {
  console.log(`Wallywood API listening on http://localhost:${config.port}`);
});

async function shutdown(): Promise<void> {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
