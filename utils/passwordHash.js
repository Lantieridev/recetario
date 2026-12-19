import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const DEFAULT_N = 16384;
const DEFAULT_R = 8;
const DEFAULT_P = 1;
const KEY_LEN = 64;
const SALT_LEN = 16;

function scryptAsync(password, salt, keylen, options) {
    return new Promise((resolve, reject) => {
        scrypt(password, salt, keylen, options, (err, derivedKey) => {
            if (err) return reject(err);
            resolve(derivedKey);
        });
    });
}

export function isScryptHash(stored) {
    return typeof stored === 'string' && stored.startsWith('scrypt$');
}

export async function hashPassword(password) {
    if (typeof password !== 'string' || password.length === 0) {
        throw new TypeError('Password must be a non-empty string');
    }
    const salt = randomBytes(SALT_LEN);
    const derivedKey = await scryptAsync(password, salt, KEY_LEN, {
        N: DEFAULT_N,
        r: DEFAULT_R,
        p: DEFAULT_P
    });
    return `scrypt$${DEFAULT_N}$${DEFAULT_R}$${DEFAULT_P}$${salt.toString('base64')}$${derivedKey.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
    if (typeof password !== 'string' || typeof stored !== 'string' || !password || !stored) {
        return { valid: false, needsRehash: false };
    }

    if (!isScryptHash(stored)) {
        const a = Buffer.from(password, 'utf8');
        const b = Buffer.from(stored, 'utf8');
        const valid = a.length === b.length && timingSafeEqual(a, b);
        return { valid, needsRehash: valid };
    }

    const parts = stored.split('$');
    if (parts.length !== 6) {
        return { valid: false, needsRehash: false };
    }

    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);

    if (!Number.isInteger(N) || N <= 0 || !Number.isInteger(r) || r <= 0 || !Number.isInteger(p) || p <= 0) {
        return { valid: false, needsRehash: false };
    }
    if (!saltB64 || !hashB64) {
        return { valid: false, needsRehash: false };
    }

    const salt = Buffer.from(saltB64, 'base64');
    const expectedHash = Buffer.from(hashB64, 'base64');
    if (salt.length === 0 || expectedHash.length === 0) {
        return { valid: false, needsRehash: false };
    }

    try {
        const derivedKey = await scryptAsync(password, salt, expectedHash.length, { N, r, p });
        if (derivedKey.length !== expectedHash.length) {
            return { valid: false, needsRehash: false };
        }
        const valid = timingSafeEqual(derivedKey, expectedHash);
        const needsRehash = valid && (N !== DEFAULT_N || r !== DEFAULT_R || p !== DEFAULT_P);
        return { valid, needsRehash };
    } catch {
        return { valid: false, needsRehash: false };
    }
}
