import { getSubjects } from "../controller/subject.js";
import express from "express";

const SubjectRouter = express.Router();
SubjectRouter.get("/subjects", getSubjects);

export default SubjectRouter;
