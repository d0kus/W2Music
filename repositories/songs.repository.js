import { pool } from '../config/db.js';

const SONG_SELECT = `
    SELECT
        s.id,
        s.title,
        s.artist,
        s.album,
        s.duration_sec AS "durationSec",
        s.is_favorite AS "isFavorite",
        s.genre_id AS "genreId",
        g.name AS "genre"
    FROM songs s
    JOIN genres g ON s.genre_id = g.id
`;

export async function getAll({ artist, search } = {}) {
    const conditions = [];
    const params = [];

    if (artist) {
        params.push(`%${artist}%`);
        conditions.push(`s.artist ILIKE $${params.length}`);
    }

    if (search) {
        params.push(`%${search}%`);
        const p = `$${params.length}`;
        conditions.push(`(s.title ILIKE ${p} OR s.artist ILIKE ${p} OR s.album ILIKE ${p} OR g.name ILIKE ${p})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(`${SONG_SELECT} ${whereClause} ORDER BY s.id ASC`, params);

    return rows;
}

export async function getById(id) {
    const { rows } = await pool.query(`${SONG_SELECT} WHERE s.id = $1`, [id]);
    return rows[0] ?? null;
}

export async function create(song){
    const { title, artist, album, durationSec, isFavorite, genreId } = song;
    const { rows } = await pool.query(
        `INSERT INTO songs (title, artist, album, duration_sec, is_favorite, genre_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [title, artist, album, durationSec, isFavorite, genreId]
    );
    return getById(rows[0].id);
}

export async function update(id, updatedSong) {
    const { title, artist, album, durationSec, isFavorite, genreId } = updatedSong;
    const { rows } = await pool.query(
        `UPDATE songs SET title = $1, artist = $2, album = $3, duration_sec = $4, is_favorite = $5, genre_id = $6
         WHERE id = $7 RETURNING id`,
        [title, artist, album, durationSec, isFavorite, genreId, id]
    );
    if (rows.length === 0) return null;
    return getById(rows[0].id);
}

export async function remove(id) {
    const { rowCount } = await pool.query(`DELETE FROM songs WHERE id = $1`, [id]);
    return rowCount > 0;
}