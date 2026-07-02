import express from "express";
import {
  getStudents,
  getStudentById,
  createStudent,
} from "../controller/student.js";

const StudentRouter = express.Router();
StudentRouter.get("/students", getStudents);
StudentRouter.get("/students/:id", getStudentById);
StudentRouter.post("/createstudent", createStudent);

export default StudentRouter;
