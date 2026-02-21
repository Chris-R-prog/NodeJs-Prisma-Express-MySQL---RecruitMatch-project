import express from "express";
import { authguard } from "../services/authgard.js";
import { getDashboard } from "../controllers/dashboardController.js";

export const dashboardRouter = express.Router();

dashboardRouter.get("/", authguard, getDashboard);
