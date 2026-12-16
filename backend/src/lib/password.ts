import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Hash a password with a random salt using scrypt.
// Returns salt:hash to be stored in database
export async function hashPassword(password: string): Promise<string> {
    // generate random salt
    const salt = randomBytes(16).toString('hex');

    // generate a 64 byte hash
    const hashed = (await scryptAsync(password, salt, 64)) as Buffer;

    // stick salt and hash together and return it
    return `${salt}:${hashed.toString('hex')}`;
}

// Verify a password with a stored salt:hash
// Returns true if it matches, false otherwise.
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
    if (typeof stored !== 'string') return false;

    // split the salt and hash
    const [salt, hash] = stored.split(':');
    if (!salt || !hash) return false;

    try {
        // hash the password part
        const hashed = (await scryptAsync(password, salt, 64)) as Buffer;
        const expected = Buffer.from(hash, 'hex');
        if (expected.length !== hashed.length) return false;
        // compare them (apparently it can prevent attacks while comparing, not sure)
        return timingSafeEqual(hashed, expected);
    } catch {
        return false;
    }
}