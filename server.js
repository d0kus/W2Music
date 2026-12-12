import http from 'node:http';
import { handleRequest } from './modules/router.js';
import { logRequest } from './modules/logger.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    logRequest(req, res);

    try {
        await handleRequest(req, res);
    } catch (error) {
        console.error('Internal Server Error:', error);

        if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal Server Error' }));
        }
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});