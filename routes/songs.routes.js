import { Router } from 'express';
import { getSongs, getSong, postSongHandler, putSongHandler, patchSongHandler, deleteSongHandler, getSongStats } from '../controllers/songs.controller.js';
import { validateSong } from '../middleware/validateSong.js';

function methodNotAllowed(allowedMethods) {
    return (req, res, next) => {
        const err = new Error(`Method ${req.method} not allowed on ${req.originalUrl}`);
        err.statusCode = 405;
        err.error = 'Method Not Allowed';
        err.allowedMethods = allowedMethods;
        next(err);
    };
}

const router = Router();

router.get('/' , getSongs);
router.post('/', validateSong(), postSongHandler);
router.all('/', methodNotAllowed(['GET', 'POST']));

router.get('/stats', getSongStats);
router.all('/stats', methodNotAllowed(['GET']));

router.get('/:id', getSong);
router.put('/:id', validateSong(), putSongHandler);
router.patch('/:id', validateSong({partial: true}), patchSongHandler);
router.delete('/:id', deleteSongHandler);
router.all('/:id', methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

export default router;