import express from "express";
import { authguard } from "../services/authgard.js";
import {
  getNewJob,
  getJobs,
  getJobById,
  getUpdateJob,
  postNewJob,
  postDeleteJob,
  postUpdateJob,
} from "../controllers/jobController.js";

export const jobRouter = express.Router();

jobRouter.get("/", authguard, getJobs);
jobRouter.get("/new", authguard, getNewJob);
jobRouter.get("/:id/update", authguard, getUpdateJob);
jobRouter.get("/:id", authguard, getJobById);
jobRouter.post("/new", authguard, postNewJob);
jobRouter.post("/:id/update", authguard, postUpdateJob);
jobRouter.post("/:id/delete", authguard, postDeleteJob);
