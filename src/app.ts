import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import jwt from "jsonwebtoken";

import reminderRoutes from "./modules/reminders/reminder.routes.js";
import { swaggerSpec } from "./config/swagger.js";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
    },
    message: "Service is healthy",
  });
});

app.post("/api-auth/login", (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Email and password are required",
    });
  }

  if (email !== "admin@test.com" || password !== "123456") {
    return res.status(401).json({
      success: false,
      data: null,
      message: "Invalid credentials",
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      success: false,
      data: null,
      message: "JWT_SECRET is missing",
    });
  }

  const user = {
    id: "admin-user-id",
    email: "admin@test.com",
  };

  const token = jwt.sign({ sub: user }, secret);

  return res.json({
    success: true,
    data: { token, user },
    message: "Login successful",
  });
});

app.get("/api-docs.json", (_req, res) => {
  res.json(swaggerSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

app.use("/api-hamsa-reminders", reminderRoutes);

export default app;