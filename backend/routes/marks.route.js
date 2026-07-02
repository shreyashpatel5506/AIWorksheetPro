import { setMarks, getMarksByStudentId } from "../controller/marks.js";
import express from "express";

const MarksRouter = express.Router();
MarksRouter.post("/marks", setMarks);
MarksRouter.get("/marks/:student_id", getMarksByStudentId);

export default MarksRouter;
