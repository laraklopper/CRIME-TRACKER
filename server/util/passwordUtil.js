/*passwordUtil.js
Shared password helpers so /auth/register, /auth/login and /users/editPassword
always store and compare passwords the same way.

- Development: passwords are stored in plaintext (HASH_PASSWORDS is not set).
- Production: set HASH_PASSWORDS=true in .env to store bcrypt hashes instead.
passwordMatches understands both formats, so turning hashing on does not lock out
users whose passwords were saved in plaintext. Their password is hashed the next
time they change it.*/
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;// Industry standard, balances security and performance
const HASH_PASSWORDS = process.env.HASH_PASSWORDS === 'true';
// bcrypt hashes start with $2a$, $2b$ or $2y$
const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$/;

// Convert a plaintext password into the value saved in the database
const preparePassword = async (plainPassword) => {
    if (!HASH_PASSWORDS) return plainPassword;
    return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// Check a plaintext password against the value saved in the database
const passwordMatches = async (plainPassword, storedPassword) => {
    if (typeof plainPassword !== 'string' || typeof storedPassword !== 'string') return false;
    if (BCRYPT_HASH_REGEX.test(storedPassword)) {
        return bcrypt.compare(plainPassword, storedPassword);
    }
    return plainPassword === storedPassword;// Plaintext password (development)
};

module.exports = { preparePassword, passwordMatches };
