import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NEO4J_URI ??= 'bolt://localhost:7687';
process.env.NEO4J_USER ??= 'neo4j';
process.env.NEO4J_PASSWORD ??= 'test';

const { default: app } = await import('../app.js');

const request = (server, method, path, body = null, headers = {}) =>
    new Promise((resolve, reject) => {
        const { port } = server.address();
        const req = http.request({ host: '127.0.0.1', port, method, path, headers }, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
        });
        req.on('error', reject);
        if (body !== null) req.write(body);
        req.end();
    });

test('app sets security headers and disables x-powered-by', async () => {
    const server = app.listen(0);
    try {
        const res = await request(server, 'GET', '/health');
        assert.equal(res.status, 200);
        assert.equal(res.headers['x-powered-by'], undefined);
        assert.equal(res.headers['x-content-type-options'], 'nosniff');
        assert.equal(res.headers['x-frame-options'], 'DENY');
        assert.equal(res.headers['referrer-policy'], 'no-referrer');
        assert.equal(res.headers['permissions-policy'], 'geolocation=(), microphone=(), camera=()');
    } finally {
        server.close();
    }
});

test('app returns 400 without stack trace on malformed JSON', async () => {
    const server = app.listen(0);
    try {
        const res = await request(
            server,
            'POST',
            '/api/usuarios/login',
            '{bad-json',
            { 'Content-Type': 'application/json' }
        );
        assert.equal(res.status, 400);
        const parsed = JSON.parse(res.body);
        assert.equal(typeof parsed.error, 'string');
        assert.equal(parsed.stack, undefined);
    } finally {
        server.close();
    }
});
