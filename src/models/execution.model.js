import { pool } from "../config/db.js";

export const Execution = {
  async create({ id, sessionId }) {
    await pool.query(
      `
      INSERT INTO executions (id, session_id, status)
      VALUES ($1, $2, 'QUEUED')
      `,
      [id, sessionId],
    );
  },

  async updateStatus(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);

    const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");

    await pool.query(
      `
      UPDATE executions
      SET ${setClause}
      WHERE id = $${keys.length + 1}
      `,
      [...values, id],
    );
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM executions WHERE id = $1`,
      [id],
    );
    return rows[0];
  },
};
