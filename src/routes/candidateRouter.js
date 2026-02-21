import express from "express";
import { authguard } from "../services/authgard.js";
import { upload } from "../services/upload.js";
import {
  getNewCandidate,
  getCandidates,
  getCandidateById,
  getUpdateCandidate,
  postNewCandidate,
  postDeleteCandidate,
  postUpdateCandidate,
} from "../controllers/candidateController.js";

export const candidateRouter = express.Router();

candidateRouter.get("/", authguard, getCandidates);
candidateRouter.get("/new", authguard, getNewCandidate);
candidateRouter.get("/:id/update", authguard, getUpdateCandidate);
candidateRouter.get("/:id", authguard, getCandidateById);
candidateRouter.post(
  "/new",
  authguard,
  upload.single("avatar"),
  postNewCandidate,
);
candidateRouter.post(
  "/:id/update",
  authguard,
  upload.single("avatar"),
  postUpdateCandidate,
);
candidateRouter.post("/:id/delete", authguard, postDeleteCandidate);
