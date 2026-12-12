import { readFile } from 'node:fs/promises';
import { getAll, getById, create } from './storage.js';
import { randomUUID } from 'node:crypto';

async function parseRequestBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        req.on('data', chunk => {
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                const body = Buffer.concat(chunks).toString('utf-8');
                const parsedBody = JSON.parse(body);
                resolve(parsedBody);
            }
            catch (err) {
                reject(err);
            }
        });
        req.on('error', err => {
            reject(err);
        });
    });
}
        

export async function handleRequest(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;

    if (req.method === 'GET' && pathname === '/') {
        const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf-8');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(html);
    }
    else if (req.method === 'GET' && pathname === '/style.css') {
        const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf-8');
        res.writeHead(200, { 'Content-Type': 'text/css' });
        res.end(css);
    }
    else if (req.method === 'GET' && pathname === '/app.js') {
        const js = await readFile(new URL('../public/app.js', import.meta.url), 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        res.end(js);
    }
    else if (req.method === 'GET' && pathname === '/api/songs') {
        const queryParams = url.searchParams;
        if (queryParams.has('artist')) {
            let artist = queryParams.get('artist');
            if (!artist || typeof artist !== 'string' || artist.trim() === '') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid artist parameter' }));
                return;
            }
            artist = artist.trim();
            const songs = await getAll();
            const filteredSongs = songs.filter(song => song.artist.toLowerCase().includes(artist.toLowerCase()));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(filteredSongs));
            return;
        }
            const songs = await getAll();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(songs));
        
    }
    else if (req.method === 'GET' && pathname.startsWith('/api/songs/') && pathname.split('/').length === 4) {
        const id = pathname.split('/')[3];
        if (!id) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Missing song ID' }));
            return;
        }
            const song = await getById(id);
            if (!song) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Song with ID ' + id + ' not found' }));
                return;
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(song));
         
        
    }
    else if (req.method === 'POST' && pathname === '/api/songs') {
        let songData;
        try {
            songData = await parseRequestBody(req);
        } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid JSON in request body' }));
            return;
        }
            if (!songData || typeof songData !== 'object' || Array.isArray(songData)) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid song data' }));
                return;
            }
            else if (!songData.title || typeof songData.title !== 'string' || songData.title.trim() === '') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing title' }));
                return;
            }
            else if (!songData.artist || typeof songData.artist !== 'string' || songData.artist.trim() === '') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing artist' }));
                return;
            }
            else if (!songData.album || typeof songData.album !== 'string' || songData.album.trim() === '') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing album' }));
                return;
            }
            else if (!songData.genre || typeof songData.genre !== 'string' || songData.genre.trim() === '') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing genre' }));
                return;
            }
            else if (!songData.durationSec || typeof songData.durationSec !== 'number' || songData.durationSec <= 0) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing durationSec' }));
                return;
            }
            else if (typeof songData.isFavorite !== 'boolean') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing isFavorite' }));
                return;
            }
            const readySongData = {
                id: randomUUID(),
                title: songData.title.trim(),
                artist: songData.artist.trim(),
                album: songData.album.trim(),
                genre: songData.genre.trim(),
                durationSec: songData.durationSec,
                isFavorite: songData.isFavorite
            };
            const newSong = await create(readySongData);
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(newSong));
        
    }
    else if (pathname === '/' || pathname === '/style.css' || pathname === '/app.js') {
        res.writeHead(405, {
            'Content-Type': 'application/json',
            'Allow': 'GET'
        });
        res.end(JSON.stringify({ error: `Method ${req.method} not allowed` }));
    }
    else if (pathname === '/api/songs') {
        res.writeHead(405, {
            'Content-Type': 'application/json',
            'Allow': 'GET, POST'
        });
        res.end(JSON.stringify({ error: `Method ${req.method} not allowed` }));
    }
    else if (pathname.startsWith('/api/songs/') && pathname.split('/').length === 4) {
        res.writeHead(405, {
            'Content-Type': 'application/json',
            'Allow': 'GET'
        });
        res.end(JSON.stringify({ error: `Method ${req.method} not allowed` }));
    }
    
    else if (pathname === '/api' || pathname.startsWith('/api/')) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
    }
    else {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end(`<h1>404 Not Found</h1><p>The requested URL ${pathname} was not found on this server.</p>`);
    }
}