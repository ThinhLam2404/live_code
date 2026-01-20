import { pool } from "../config/db.js";

const CodeSession = {
  async create({ id, language, source_code, status }) {
    await pool.query(
      `
      INSERT INTO code_sessions (id, language, source_code, status)
      VALUES ($1, $2, $3, $4)
      `,
      [id, language, source_code, status],
    );
  },

  async update(id, { source_code, language }) {
    await pool.query(
      `
      UPDATE code_sessions
      SET source_code = $1, language = $2, updated_at = NOW()
      WHERE id = $3
      `,
      [source_code, language, id],
    );
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM code_sessions WHERE id = $1`,
      [id],
    );
    return rows[0];
  },
};

export default CodeSession;
