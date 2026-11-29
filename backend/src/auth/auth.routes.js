import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  customerRegister,
  customerLogin,
  employeeLogin,
  currentUser,
} from "./auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

export function createAuthRouter() {
  const router = express.Router();
  const loginLimit = {
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many login attempts. Please try again later." },
  };
  const registrationLimit = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 50,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many registration attempts. Please try again later." },
  });
  router.get("/me", authenticate, currentUser);

  router.post("/customer/register", registrationLimit, customerRegister);

  router.post("/customer/login", rateLimit(loginLimit), customerLogin);

  router.post("/employee/login", rateLimit(loginLimit), employeeLogin);
  return router;
}

export default createAuthRouter();
