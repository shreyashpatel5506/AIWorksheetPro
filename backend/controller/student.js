import pool from "../db.js";

export const getStudents = async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.query("SELECT * FROM students");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching students:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};

export const getStudentById = async (req, res) => {
  const { id } = req.params;
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({ error: "Invalid student id" });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.query(
      "SELECT * FROM students WHERE id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching student:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};

export const createStudent = async (req, res) => {
  const { name, roll_no, standard } = req.body;

  const trimmedName = typeof name === "string" ? name.trim() : "";
  const parsedRollNo = Number(roll_no);
  const trimmedStandard =
    typeof standard === "string"
      ? standard.trim()
      : String(standard || "").trim();

  if (trimmedName.length < 2) {
    return res
      .status(400)
      .json({ error: "Name is required and must be at least 2 characters" });
  }

  if (!Number.isInteger(parsedRollNo) || parsedRollNo <= 0) {
    return res
      .status(400)
      .json({ error: "Roll number must be a positive integer" });
  }

  if (!trimmedStandard) {
    return res.status(400).json({ error: "Standard/Class is required" });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    const [result] = await connection.query(
      "INSERT INTO students (name, roll_no, standard) VALUES (?, ?, ?)",
      [trimmedName, parsedRollNo, trimmedStandard],
    );

    res.status(201).json({
      id: result.insertId,
      name: trimmedName,
      roll_no: parsedRollNo,
      standard: trimmedStandard,
    });
  } catch (error) {
    console.error("Error creating student:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Roll number already exists" });
    }

    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};
