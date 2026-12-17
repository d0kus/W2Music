import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const LOG_DIR = path.resolve('logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

export function logRequest(req, res, next) {
    req.requestId = randomUUID();
    const startTime = Date.now();
    const timestamp = new Date().toISOString();

    res.on('finish', async () => {
        const duration = Date.now() - startTime;
        const logLine = `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

        console.log(logLine);

        try {
            await mkdir(LOG_DIR, { recursive: true });
            await appendFile(LOG_FILE, logLine + '\n', 'utf-8');
        } catch (err) {
            console.error('Failed to write request log:', err.message);
        }
    });
    next();
}