import pool from "../db.js";

export const getSubjects = async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.query("SELECT * FROM subjects");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching subjects:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    connection?.release();
  }
};
