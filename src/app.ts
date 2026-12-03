import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import cartlineRoutes from "./routes/cartlineRoutes.js";
import genrePosterRelRoutes from "./routes/genrePosterRelRoutes.js";
import genreRoutes from "./routes/genreRoutes.js";
import posterRoutes from "./routes/posterRoutes.js";
import userRatingRoutes from "./routes/userRatingRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posters", posterRoutes);
app.use("/api/genres", genreRoutes);
app.use("/api/cartlines", cartlineRoutes);
app.use("/api/user-ratings", userRatingRoutes);
app.use("/api/genre-poster-rels", genrePosterRelRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found." });
});
app.use(errorHandler);

export default app;
