
function createHttpError(statusCode, error, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.error = error;
  return err;
}

export async function searchExternalSongs(rawQuery) {
    if (!rawQuery || typeof rawQuery !== 'string' || rawQuery.trim() === '') {
        throw { statusCode: 400, error: 'Bad Request', message: 'Query parameter is required and must be a non-empty string' };
    }
    const query = rawQuery.trim();
     const baseUrl = process.env.EXTERNAL_API_URL;
     if (!baseUrl) {
       throw createHttpError(502, "Bad Gateway", "External API URL is not configured");
     }

    const url = `${process.env.EXTERNAL_API_URL}?media=music&entity=song&limit=10&term=${encodeURIComponent(query)}`;

    let response
    try {
        response = await fetch(url);
    } catch (err) {
        console.error('External API request failed:', err.message);
        throw createHttpError(502, 'Bad Gateway', 'External music API is unavailable');
    }

    if (!response.ok) {
         throw createHttpError(502, 'Bad Gateway', 'External API error: ' + response.status);
    }

    let data
    try {
        data = await response.json();
    } catch (err) {
        console.error('External API JSON error:', err.message);
        throw createHttpError(502, 'Bad Gateway', 'Invalid response from external API');
    }

    if (!data.results || data.results.length === 0) {
        throw { statusCode: 404, error: 'Not Found', message: 'No songs found for the given query' };
    }
    
    return data.results.map(song => ({
        title: song.trackName,
        artist: song.artistName,
        album: song.collectionName,
        genre: song.primaryGenreName,
        durationSec: song.trackTimeMillis ? Math.floor(song.trackTimeMillis / 1000) : null
    }));
}