import {Router} from 'express';
import { getGenres } from '../controllers/genres.controller.js';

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

router.get('/', getGenres);
router.all('/', methodNotAllowed(['GET']));

export default router;