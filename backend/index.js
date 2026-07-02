import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";
import StudentRouter from "./routes/student.route.js";
import SubjectRouter from "./routes/subject.route.js";
import MarksRouter from "./routes/marks.route.js";

dotenv.config();

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.send("Hello from the backend!");
  } catch (error) {
    console.error("Error handling request:", error.message);
    res.status(500).send("Internal Server Error");
  }
});

app.use("/api", StudentRouter);
app.use("/api", SubjectRouter);
app.use("/api", MarksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
