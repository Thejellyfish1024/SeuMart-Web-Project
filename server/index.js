import express from "express";
const app = express();
import "dotenv/config";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";
import { readdirSync } from "fs";
import connectCloudinary from "./config/cloudinary.js";
import dbConnect from "./config/mongodb.js";

// --- CORS setup ---
const allowedOrigins = [
  process.env.ADMIN_URL,
  process.env.CLIENT_URL,
  "http://localhost:5174",
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (process.env.NODE_ENV === "development") return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// --- DB + Cloudinary connections (only once) ---
dbConnect();
connectCloudinary();

// --- Auto-load routes ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const routesPath = path.resolve(__dirname, "./routes");
const routeFiles = readdirSync(routesPath);
for (const file of routeFiles) {
  const routeModule = await import(`./routes/${file}`);
  app.use("/", routeModule.default);
}

// --- Root endpoint ---
app.get("/", (req, res) => {
  res.send("API is running ✅");
});

// --- Export for Vercel ---
export default app;

// --- Local run only ---
if (process.env.NODE_ENV !== "production") {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running locally on port ${port}`));
}
