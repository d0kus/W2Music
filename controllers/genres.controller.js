import { getAllGenres } from '../services/genres.service.js';

export async function getGenres(req, res) {
    const genres = await getAllGenres();
    res.status(200).json(genres);
}