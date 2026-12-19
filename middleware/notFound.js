
export function notFoundHandler(req, res, next) {
    if (req.originalUrl === '/api' || req.originalUrl.startsWith('/api/')) {
        const err = new Error(`Route ${req.originalUrl} does not exist`);
        err.statusCode = 404;
        err.error = 'Not Found';
        return next(err);
    }
    res.status(404).type('html').send('<h1>404 Not Found</h1>');
}