/**
 * Simple in-memory fixed-window rate limiter middleware.
 * @param {object} [options]
 * @param {number} [options.windowMs=900000] - Window duration in ms (default 15 min)
 * @param {number} [options.max=10] - Max requests per window per key
 * @param {(req: import('express').Request) => string} [options.keyGenerator]
 * @returns {import('express').RequestHandler}
 */
export const createRateLimiter = ({
    windowMs = 15 * 60 * 1000,
    max = 10,
    keyGenerator = (req) => req.ip || req.socket?.remoteAddress || 'unknown'
} = {}) => {
    const hits = new Map();

    return (req, res, next) => {
        const now = Date.now();
        const key = keyGenerator(req);
        const entry = hits.get(key);

        if (!entry || now >= entry.resetAt) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }

        if (entry.count >= max) {
            const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
            res.set('Retry-After', String(Math.max(1, retryAfterSeconds)));
            return res.status(429).json({
                error: 'Demasiados intentos. Por favor, intenta nuevamente más tarde.'
            });
        }

        entry.count += 1;
        return next();
    };
};
