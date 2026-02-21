import express from "express";
import { authguard } from "../services/authgard.js";
import {
  assignCandidate,
  unassignCandidate,
} from "../controllers/assignmentController.js";

export const assignmentRouter = express.Router();

assignmentRouter.post("/assign", authguard, assignCandidate);
assignmentRouter.post("/unassign", authguard, unassignCandidate);
