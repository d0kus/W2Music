import { getAll, getById, create, update, remove } from '../repositories/songs.repository.js';

const ALLOWED_QUERY_PARAMS = new Set(['artist', 'search', 'sort', 'order', 'page', 'limit']);
const ALLOWED_SORT_FIELDS = new Set(['title', 'artist', 'album', 'genre', 'durationSec']);

function createHttpError(statusCode, error, message) {
    const err = new Error(message);
    err.statusCode = statusCode;
    err.error = error;
    return err;
}

function parseId(rawId){
    const id = Number(rawId);
    if (!/^\d+$/.test(rawId) || !Number.isInteger(id) || id < 1) {
        throw createHttpError(400, 'Bad Request', `Invalid ID: ${rawId}`);
    }
    return id;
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


    const artist = query.artist ? String(query.artist).trim() : '';
    const search = query.search ? String(query.search).trim() : '';
    let allSongs = await getAll({artist, search});
  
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
    const numericId = parseId(id);
    const song = await getById(numericId);
    if (!song) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }
    return song;
}

export async function createSong(songData) {
    const newSongData = {
        title: songData.title.trim(),
        artist: songData.artist.trim(),
        album: songData.album.trim(),
        genreId: songData.genreId,
        durationSec: songData.durationSec,
        isFavorite: songData.isFavorite
    };

    const newSong = await create(newSongData);
    return newSong;
}

export async function replaceSong(id, songData) {
    const numericId = parseId(id);
    const existingSong = await getById(numericId);
    if (!existingSong) {
        throw createHttpError(404, 'Not Found', `Song with id ${id} not found`);
    }

    const replacedSong = {
        title: songData.title.trim(),
        artist: songData.artist.trim(),
        album: songData.album.trim(),
        genreId: songData.genreId,
        durationSec: songData.durationSec,
        isFavorite: songData.isFavorite
    };

    const updatedSong = await update(numericId, replacedSong);
    return updatedSong;
}

export async function patchSong(id, songData) {
    const numericId = parseId(id);
    const existingSong = await getById(numericId);
    if (!existingSong) {
        throw createHttpError(404, 'Not Found', `Song with id ${numericId} not found`);
    }

    const updatedSong = { ...existingSong};
    if (songData.title !== undefined) updatedSong.title = songData.title.trim();
    if (songData.artist !== undefined) updatedSong.artist = songData.artist.trim();
    if (songData.album !== undefined) updatedSong.album = songData.album.trim();
    if (songData.genreId !== undefined) updatedSong.genreId = songData.genreId;
    if (songData.durationSec !== undefined) updatedSong.durationSec = songData.durationSec;
    if (songData.isFavorite !== undefined) updatedSong.isFavorite = songData.isFavorite;

    const finalUpdatedSong = await update(numericId, updatedSong);
    return finalUpdatedSong;
}

export async function deleteSong(id) {
    const numericId = parseId(id);

    const deleted = await remove(numericId);
    if (!deleted) {
        throw createHttpError(404, 'Not Found', `Song with id ${numericId} not found`);
    }
    return { message: `Song with id ${numericId} deleted successfully` };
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