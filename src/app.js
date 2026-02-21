import express from "express";
import session from "express-session";
import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import { assignmentRouter } from "./routes/assignmentRouter.js";
import { candidateRouter } from "./routes/candidateRouter.js";
import { jobRouter } from "./routes/jobRouter.js";
import { companyRouter } from "./routes/companyRouter.js";
import { dashboardRouter } from "./routes/dashboardRouter.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/static", express.static(path.resolve("public")));
app.use(express.urlencoded({ extended: true }));

//utilisation du json pour test
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: true,
  }),
);

app.use(assignmentRouter);
app.use("/candidate", candidateRouter);
app.use("/job", jobRouter);
app.use(companyRouter);
app.use("/dashboard", dashboardRouter);

app.listen(process.env.PORT, (error) => {
  error
    ? console.log("Erreur")
    : console.log(`Connecté sur le port ${process.env.PORT}`);
});
console.log("HOST:", process.env.DB_HOST);
console.log("PORT:", process.env.DB_PORT);
