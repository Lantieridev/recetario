import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../utils/rateLimiter.js';

const makeReq = (ip = '127.0.0.1') => ({ ip, socket: { remoteAddress: ip } });

const makeRes = () => {
    const headers = {};
    let statusCode = 200;
    let body = null;
    return {
        headers,
        get statusCode() { return statusCode; },
        get body() { return body; },
        set(k, v) { headers[k] = v; },
        status(code) { statusCode = code; return this; },
        json(payload) { body = payload; return this; }
    };
};

test('createRateLimiter allows requests up to max and blocks excess with 429', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    const req = makeReq('10.0.0.1');

    let nextCalls = 0;
    limiter(req, makeRes(), () => { nextCalls += 1; });
    limiter(req, makeRes(), () => { nextCalls += 1; });
    assert.equal(nextCalls, 2);

    const res3 = makeRes();
    limiter(req, res3, () => { nextCalls += 1; });
    assert.equal(nextCalls, 2);
    assert.equal(res3.statusCode, 429);
    assert.ok(res3.headers['Retry-After']);
    assert.ok(res3.body?.error);
});

test('createRateLimiter tracks keys independently', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 1 });
    let nextCalls = 0;
    limiter(makeReq('10.0.0.1'), makeRes(), () => { nextCalls += 1; });
    limiter(makeReq('10.0.0.2'), makeRes(), () => { nextCalls += 1; });
    assert.equal(nextCalls, 2);
});
