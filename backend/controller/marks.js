// CREATE TABLE marks (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     student_id INT NOT NULL,
//     subject_id INT NOT NULL,
//     score INT NOT NULL,
//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
//     FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
// );

import pool from "../db.js";

export const setMarks = async (req, res) => {
  const { student_id, subject_id, score } = req.body;

  const parsedStudentId = Number(student_id);
  const parsedSubjectId = Number(subject_id);
  const parsedScore = Number(score);

  if (!Number.isInteger(parsedStudentId) || parsedStudentId <= 0) {
    return res
      .status(400)
      .json({ error: "student_id must be a positive integer" });
  }

  if (!Number.isInteger(parsedSubjectId) || parsedSubjectId <= 0) {
    return res
      .status(400)
      .json({ error: "subject_id must be a positive integer" });
  }

  if (!Number.isInteger(parsedScore) || parsedScore < 0 || parsedScore > 100) {
    return res
      .status(400)
      .json({ error: "score must be an integer between 0 and 100" });
  }

  let connection;
  try {
    connection = await pool.getConnection();

    const [studentRows] = await connection.query(
      "SELECT id FROM students WHERE id = ?",
      [parsedStudentId],
    );

    if (studentRows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const [subjectRows] = await connection.query(
      "SELECT id FROM subjects WHERE id = ?",
      [parsedSubjectId],
    );

    if (subjectRows.length === 0) {
      return res.status(404).json({ error: "Subject not found" });
    }

    const [existingMarkRows] = await connection.query(
      "SELECT id FROM marks WHERE student_id = ? AND subject_id = ?",
      [parsedStudentId, parsedSubjectId],
    );

    if (existingMarkRows.length > 0) {
      await connection.query("UPDATE marks SET score = ? WHERE id = ?", [
        parsedScore,
        existingMarkRows[0].id,
      ]);

      return res.status(200).json({
        id: existingMarkRows[0].id,
        student_id: parsedStudentId,
        subject_id: parsedSubjectId,
        score: parsedScore,
      });
    }

    const [result] = await connection.query(
      "INSERT INTO marks (student_id, subject_id, score) VALUES (?, ?, ?)",
      [parsedStudentId, parsedSubjectId, parsedScore],
    );

    res.status(201).json({
      id: result.insertId,
      student_id: parsedStudentId,
      subject_id: parsedSubjectId,
      score: parsedScore,
    });
  } catch (error) {
    console.error("Error setting marks:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};

export const getMarksByStudentId = async (req, res) => {
  const { student_id } = req.params;
  if (!Number.isInteger(Number(student_id)) || Number(student_id) <= 0) {
    return res.status(400).json({ error: "Invalid student_id" });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.query(
      "SELECT m.id, m.score, s.subject FROM marks m JOIN subjects s ON m.subject_id = s.id WHERE m.student_id = ?",
      [student_id],
    );
    res.json(rows);
  } catch (error) {
    console.error("Error fetching marks:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};
