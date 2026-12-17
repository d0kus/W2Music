import { getAll, getById, create, update, remove } from '../repositories/songs.repository.js';
import { randomUUID } from 'node:crypto';

const ALLOWED_QUERY_PARAMS = new Set(['artist', 'search', 'sort', 'order', 'page', 'limit']);
const ALLOWED_SORT_FIELDS = new Set(['title', 'artist', 'album', 'genre', 'durationSec']);

function createHttpError(statusCode, error, message) {
    const err = new Error(message);
    err.statusCode = statusCode;
    err.error = error;
    return err;
}

async function checkDuplicate(title, artist, excludeId = null) {
    const allSongs = await getAll();
    const duplicate = allSongs.find(song =>
        song.title.toLowerCase() === title.toLowerCase() &&
        song.artist.toLowerCase() === artist.toLowerCase() &&
        String(song.id) !== String(excludeId)
    );
    if (duplicate) {
        throw createHttpError(409, 'Conflict', `Song with title "${title}" by artist "${artist}" already exists.`);
    }
}

export async function getAllSongs(query = {}) {
    const unknownParams = Object.keys(query).filter(key => !ALLOWED_QUERY_PARAMS.has(key));
    if (unknownParams.length > 0) {
        throw createHttpError(400, 'Bad Request', `Unknown query parameter(s): ${unknownParams.join(', ')}`);
    }

    const sort = query.sort !== undefined ? String(query.sort).trim() : null;
    const order = query.order !== undefined ? String(query.order).trim().toLowerCase() : 'asc';
    const page = query.page !== undefined ? Number(query.page) : 1;
    const limit = query.limit !== undefined ? Number(query.limit) : 10;

    if (sort !== null && !ALLOWED_SORT_FIELDS.has(sort)) {
        throw createHttpError(400, 'Bad Request', `Invalid sort field: ${sort}`);
    }
    if (order !== 'asc' && order !== 'desc') {
        throw createHttpError(400, 'Bad Request', `Order must be either 'asc' or 'desc', got: ${order}`);
    }
    if (query.page !== undefined && (String(query.page).trim() === '' || !Number.isInteger(page) || page < 1)) {
        throw createHttpError(400, 'Bad Request', `Page must be a positive integer, got: ${query.page}`);
    }
    if (query.limit !== undefined && (String(query.limit).trim() === '' || !Number.isInteger(limit) || limit < 1 || limit > 100)) {
        throw createHttpError(400, 'Bad Request', `Limit must be an integer between 1 and 100, got: ${query.limit}`);
    }


    let allSongs = await getAll();
    if (query.artist && query.artist.trim() !== '') {
        const artistName = query.artist.trim().toLowerCase();
        allSongs = allSongs.filter(song => song.artist.toLowerCase().includes(artistName));
    }
    if (query.search && String(query.search).trim() !== '') {
        const searchTerm = query.search.trim().toLowerCase();
        allSongs = allSongs.filter(song =>
             song.title.toLowerCase().includes(searchTerm) ||
             song.artist.toLowerCase().includes(searchTerm) ||
             song.album.toLowerCase().includes(searchTerm) ||
             song.genre.toLowerCase().includes(searchTerm)
        );
    }

    if (sort) {
        const dir = order === 'asc' ? 1 : -1;
        allSongs.sort((a, b) => {
            if (typeof a[sort] === 'number') {
                return (a[sort] - b[sort]) * dir;
            }
            return String(a[sort]).localeCompare(String(b[sort])) * dir;
        });
    }

    const totalItems = allSongs.length;
    const totalPages = Math.ceil(totalItems / limit);
    const start = (page - 1) * limit;
    const data = allSongs.slice(start, start + limit);

    return {
        data,
        pagination: {page, limit, totalItems, totalPages}
    };
}

export async function getSongById(id) {
    const song = await getById(id);
    if (!song) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }
    return song;
}

export async function createSong(songData) {
    const newSongData = {
        id: randomUUID(),
        title: songData.title.trim(),
        artist: songData.artist.trim(),
        album: songData.album.trim(),
        genre: songData.genre.trim(),
        durationSec: songData.durationSec,
        isFavorite: songData.isFavorite
    };

    await checkDuplicate(newSongData.title, newSongData.artist, newSongData.id);
    const newSong = await create(newSongData);
    return newSong;
}

export async function replaceSong(id, songData) {
    const existingSong = await getById(id);
    if (!existingSong) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }

    const replacedSong = {
        id: existingSong.id,
        title: songData.title.trim(),
        artist: songData.artist.trim(),
        album: songData.album.trim(),
        genre: songData.genre.trim(),
        durationSec: songData.durationSec,
        isFavorite: songData.isFavorite
    };

    await checkDuplicate(replacedSong.title, replacedSong.artist, id);
    const updatedSong = await update(id, replacedSong);
    return updatedSong;
}

export async function patchSong(id, songData) {
    const existingSong = await getById(id);
    if (!existingSong) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }

    const updatedSong = { ...existingSong};
    if (songData.title !== undefined) updatedSong.title = songData.title.trim();
    if (songData.artist !== undefined) updatedSong.artist = songData.artist.trim();
    if (songData.album !== undefined) updatedSong.album = songData.album.trim();
    if (songData.genre !== undefined) updatedSong.genre = songData.genre.trim();
    if (songData.durationSec !== undefined) updatedSong.durationSec = songData.durationSec;
    if (songData.isFavorite !== undefined) updatedSong.isFavorite = songData.isFavorite;

    await checkDuplicate(updatedSong.title, updatedSong.artist, id);
    const finalUpdatedSong = await update(id, updatedSong);
    return finalUpdatedSong;
}

export async function deleteSong(id) {
    const existingSong = await getById(id);
    if (!existingSong) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }
    const success = await remove(id);
    if (!success) {
        throw createHttpError(500, 'Internal Server Error', `Failed to delete song with id ${id}`);
    }
    return { message: `Song with id ${id} deleted successfully` };
}

export async function getStats() {
    const allSongs = await getAll();
    return {
        totalSongs: allSongs.length,
        favoriteSongs: allSongs.filter(s => s.isFavorite).length,
        totalDurationSec: allSongs.reduce((sum, s) => sum + s.durationSec, 0),
        artistsCount: new Set(allSongs.map(s => s.artist.toLowerCase())).size,
        genresCount: new Set(allSongs.map(s => s.genre.toLowerCase())).size
    };
}