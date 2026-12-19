import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, isScryptHash } from '../utils/passwordHash.js';

describe('passwordHash', () => {
    it('hashes a password in self-describing scrypt$N$r$p$salt$hash base64 format', async () => {
        const hash = await hashPassword('my-secret-password');
        assert.equal(isScryptHash(hash), true);

        const parts = hash.split('$');
        assert.equal(parts.length, 6);
        assert.equal(parts[0], 'scrypt');

        const N = Number(parts[1]);
        const r = Number(parts[2]);
        const p = Number(parts[3]);
        assert.ok(Number.isInteger(N) && N > 0);
        assert.ok(Number.isInteger(r) && r > 0);
        assert.ok(Number.isInteger(p) && p > 0);

        const salt = Buffer.from(parts[4], 'base64');
        const derived = Buffer.from(parts[5], 'base64');
        assert.ok(salt.length >= 16, `expected salt >= 16 bytes, got ${salt.length}`);
        assert.equal(derived.length, 64);

        const hash2 = await hashPassword('my-secret-password');
        assert.notEqual(hash, hash2, 'each hash should use a unique random salt');
    });

    it('verifies a matching password', async () => {
        const hash = await hashPassword('correct-horse-battery-staple');
        const result = await verifyPassword('correct-horse-battery-staple', hash);
        assert.deepEqual(result, { valid: true, needsRehash: false });
    });

    it('rejects a wrong password', async () => {
        const hash = await hashPassword('correct-horse-battery-staple');
        const result = await verifyPassword('wrong-password', hash);
        assert.deepEqual(result, { valid: false, needsRehash: false });
    });

    it('rejects a tampered or malformed hash', async () => {
        const hash = await hashPassword('secret');
        const parts = hash.split('$');
        const tamperedBytes = Buffer.from(parts[5], 'base64');
        tamperedBytes[0] ^= 0xff;
        parts[5] = tamperedBytes.toString('base64');
        const tampered = parts.join('$');

        assert.deepEqual(await verifyPassword('secret', tampered), { valid: false, needsRehash: false });
        assert.deepEqual(await verifyPassword('secret', 'scrypt$bad$format'), { valid: false, needsRehash: false });
        assert.deepEqual(await verifyPassword('secret', 'scrypt$0$8$1$abc$def'), { valid: false, needsRehash: false });
    });

    it('supports migrate-on-login for legacy plaintext passwords', async () => {
        const ok = await verifyPassword('legacy-pass', 'legacy-pass');
        assert.deepEqual(ok, { valid: true, needsRehash: true });

        const bad = await verifyPassword('wrong-pass', 'legacy-pass');
        assert.deepEqual(bad, { valid: false, needsRehash: false });
    });
});
