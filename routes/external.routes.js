import {searchSongs} from '../controllers/external.controller.js';
import {Router} from 'express';

function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    const err = new Error(
      `Method ${req.method} not allowed on ${req.originalUrl}`,
    );
    err.statusCode = 405;
    err.error = "Method Not Allowed";
    err.allowedMethods = allowedMethods;
    next(err);
  };
}

const router = Router();

router.get('/', searchSongs);
router.all('/', methodNotAllowed(['GET']));

export default router;