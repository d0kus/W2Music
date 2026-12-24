import express from 'express';
import path from 'node:path';
import { logRequest } from './middleware/logger.js';
import songsRoutes from './routes/songs.routes.js';
import genresRoutes from './routes/genres.routes.js';
import externalRoutes from './routes/external.routes.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

const PUBLIC_DIR = path.resolve('./public');

app.use(logRequest);
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

app.get('/', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.use('/api/songs', songsRoutes);
app.use('/api/genres', genresRoutes);
app.use('/api/external', externalRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;