
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }
    
    if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
        return res.status(400).json({ error: 'Bad Request', message: 'Invalid JSON in request body', requestId: req.requestId});
    }

    if ([400, 404, 405, 409, 502].includes(err.statusCode)) {
        if (err.statusCode === 405 && err.allowedMethods) {
            res.set('Allow', Array.isArray(err.allowedMethods) ? err.allowedMethods.join(', ') : err.allowedMethods);
        }

        return res.status(err.statusCode).json({ error: err.error || 'Error', message: err.message, requestId: req.requestId });
    }
    if (err.code === '23505') {
        return res.status(409).json({ error: 'Conflict', message: 'A record with the same values already exists', requestId: req.requestId });
    }
    if (err.code === '23503') {
        return res.status(400).json({ error: 'Bad Request', message: 'Selected genre does not exist', requestId: req.requestId });
    }
    else {
        console.error(`[${req.requestId}] Internal Server Error`, err);
        res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred', requestId: req.requestId });
    }

}