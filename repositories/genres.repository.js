import { pool } from '../config/db.js';

export async function getAll() {
    const { rows } = await pool.query('SELECT * FROM genres ORDER BY id ASC');
    return rows;
}