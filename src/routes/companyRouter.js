import express from "express";
import {
  home,
  getRegister,
  postRegister,
  getLogin,
  postLogin,
} from "../controllers/companyController.js";

export const companyRouter = express.Router();

companyRouter.get("/", home);

companyRouter.get("/register", getRegister);
companyRouter.post("/register", postRegister);

companyRouter.get("/login", getLogin);
companyRouter.post("/login", postLogin);
