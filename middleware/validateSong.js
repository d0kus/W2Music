
const ALLOWED_FIELDS = new Set(['title', 'artist', 'album', 'durationSec', 'genreId', 'isFavorite']);

export function validateSong({partial = false} = {}) {
    return (req, res, next) => {
        const body = req.body;
        const details = [];

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return res.status(400).json({error: 'Validation failed', details: [{field: 'body', message: 'Body must be a JSON object'}], requestId: req.requestId});
        }

        for (const key of Object.keys(body)) {
            if (key !== 'id' && !ALLOWED_FIELDS.has(key)) {
                details.push({field: key, message: `Unknown field ${key} is not allowed.`});
            }
        }
        if (partial && Object.keys(body).length === 0) {
            details.push({field: 'body', message: 'At least one field must be provided for update.'});
        }

        if ('id' in body) {
            details.push({field: 'id', message: 'ID cannot be set manually.'});
        }


        if (!partial || body.title !== undefined) {
            if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
                details.push({field: 'title', message: 'Title must be a non-empty string.'});
            }
        }

        if (!partial || body.artist !== undefined) {
            if (!body.artist || typeof body.artist !== 'string' || body.artist.trim() === '') {
                details.push({field: 'artist', message: 'Artist must be a non-empty string.'});
            }
        }

        if (!partial || body.album !== undefined) {
            if (!body.album || typeof body.album !== 'string' || body.album.trim() === '') {
                details.push({field: 'album', message: 'Album must be a non-empty string.'});
            }
        }

        if (!partial || body.durationSec !== undefined) {
            if (typeof body.durationSec !== 'number' || !Number.isInteger(body.durationSec) || body.durationSec <= 0 || body.durationSec > 3600) {
                details.push({field: 'durationSec', message: 'Duration must be a number between 1 and 3600.'});
            }
        }

        if (!partial || body.genreId !== undefined) {
            if (typeof body.genreId !== 'number' || !Number.isInteger(body.genreId) || body.genreId <= 0) {
                details.push({field: 'genreId', message: 'Genre ID must be a positive integer.'});
            }
        }

        if (!partial || body.isFavorite !== undefined) {
            if (typeof body.isFavorite !== 'boolean') {
                details.push({field: 'isFavorite', message: 'isFavorite must be a boolean.'});
            }
        }

        if (details.length > 0) {
            return res.status(400).json({error: 'Validation failed', details, requestId: req.requestId});
        }

        next();
    };
}