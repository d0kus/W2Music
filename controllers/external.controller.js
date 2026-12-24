import { searchExternalSongs } from '../services/external.service.js';

export async function searchSongs(req, res) {
    const songs = await searchExternalSongs(req.query.query);
    res.status(200).json(songs);
}