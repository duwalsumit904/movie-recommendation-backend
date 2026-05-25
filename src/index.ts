require("dotenv").config();
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import authRoute from "./routes/auth";
import movieRoutes from "./routes/movies";

const app = express();
const port = process.env.PORT || 3000;

console.log("Starting server...");

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

console.log("Middleware loaded");

app.get("/", (req: any, res: any) => {
  res.json({ message: "Movie app is running" });
});

console.log("Health check added");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth", authLimiter, authRoute);
app.use("/api/movies", movieRoutes);

console.log("All routes registered");

app.listen(port, () => {
  console.log(`✅ server is running on localhost:${port}`);
});


try {
  app.listen(port, () => {
    console.log(`✅ server is running on localhost:${port}`);
  });
} catch (error: any) {
  console.error("❌ Server startup error:", error.message);
  console.error(error);
}