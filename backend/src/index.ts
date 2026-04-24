import express from "express";
import cors from "cors";
import ipRangeCheck from "ip-range-check";
import apiRoutes from "./routes.js"; // Ensure the .js extension for ESM
import dotenv from "dotenv";

const allowedRanges = ["74.220.48.0/24", "74.220.56.0/24"];

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  // Add your production domains here
];

const corsOptions = {
  origin: (origin:any, callback:any) => {
    // 1. Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);

    // 2. Check if the origin is in our explicit list
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    const ip = origin.replace(/^https?:\/\//, "").split(":")[0];
    if (ipRangeCheck(ip, allowedRanges)) {
      return callback(null, true);
    }

    callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};

const app = express();
app.use(cors(corsOptions));

dotenv.config();

const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api", apiRoutes);

app.listen(port, () => {
  console.log(`Dummy Backend running on http://localhost:${port}`);
  console.log(
    `Auth verification endpoint available at /api/verify-socket-auth`,
  );
});
