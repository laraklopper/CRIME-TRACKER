# Project Dependencies Explained

A reference for every package in this project's `package.json`: what it does, why a MERN backend needs it, and a short usage example.

---

## Quick Reference

| Package | Version | Category | One-line purpose |
|---|---|---|---|
| `bcrypt` | ^6.0.0 | Security / Auth | Hashes and verifies passwords |
| `cors` | ^2.8.6 | Security / HTTP | Lets your React frontend call the API from another origin |
| `dotenv` | ^18.0.10 | Configuration | Loads secrets from a `.env` file into `process.env` |
| `express` | ^5.3.0 | Core framework | Web server, routing and middleware |
| `express-rate-limit` | ^8.7.5 | Security | Limits how many requests a client can make |
| `helmet` | ^8.3.0 | Security / HTTP | Sets secure HTTP response headers |
| `jsonwebtoken` | ^9.0.3 | Security / Auth | Creates and verifies JWTs for login sessions |
| `mongoose` | ^9.13.1 | Database | MongoDB object modelling (schemas, models, queries) |
| `multer` | ^2.5.0 | File handling | Parses `multipart/form-data` file uploads |
| `nodemon` | ^3.1.14 | Dev tooling | Restarts the server automatically when files change |
| `sharp` | ^0.35.6 | Image processing | Resizes, compresses and converts images |

> **About the `^` (caret):** `^9.13.1` means "any version from 9.13.1 up to, but not including, 10.0.0". npm may install newer minor and patch releases, but never a new major version, which could contain breaking changes.

---

## 1. Core Framework

### `express`
**What it is:** The minimal web framework that powers your Node.js API. It handles routing (`GET /api/products`), request parsing, and the middleware chain that every other package on this list plugs into.

**Why you need it:** It is the "E" in MERN; without it there is no server.

**Version note (v5):** Express 5 passes rejected promises from `async` route handlers to your error-handling middleware automatically, so you no longer need `express-async-handler` or a try/catch in every route just to forward errors.

```js
const express = require('express');
const app = express();

app.use(express.json()); // parse JSON request bodies

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' }); // simple health-check route
});

app.listen(process.env.PORT || 5000); // start the server
```

---

## 2. Database

### `mongoose`
**What it is:** An ODM (Object Data Modelling) library for MongoDB. It lets you define **schemas** (shape and validation rules for your data), turn them into **models**, and query the database with clean methods like `find()`, `create()` and `findByIdAndUpdate()`.

**Why you need it:** MongoDB itself is schemaless. Mongoose adds structure, validation, defaults, relationships (`ref` + `populate()`), and middleware hooks (e.g. `pre('save')`).

```js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },        // required, whitespace trimmed
  email: { type: String, required: true, unique: true },      // unique index
  password: { type: String, required: true, select: false },  // hidden from queries by default
}, { timestamps: true });                                     // adds createdAt / updatedAt

module.exports = mongoose.model('User', userSchema);
```

```js
mongoose.connect(process.env.MONGO_URI); // connect once at app start-up
```

---

## 3. Configuration

### `dotenv`
**What it is:** Reads key/value pairs from a `.env` file in your project root and loads them into `process.env`.

**Why you need it:** It keeps secrets (database URIs, JWT secrets, API keys) **out of your source code** and out of Git.

```bash
# .env  (add this file to .gitignore!)
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/mydb
JWT_SECRET=a-long-random-string
```

```js
require('dotenv').config(); // call this as early as possible, at the top of server.js
console.log(process.env.PORT); // 5000
```

> **Tip:** Commit a `.env.example` with the keys but no real values, so other developers know what to set.

---

## 4. Authentication & Passwords

### `bcrypt`
**What it is:** A password-hashing library. It turns a plain-text password into a salted, one-way hash, and later checks a login attempt against that hash.

**Why you need it:** You must **never** store plain-text passwords. bcrypt is deliberately slow (controlled by the "salt rounds" cost factor), which makes brute-force attacks expensive.

```js
const bcrypt = require('bcrypt');

const hash = await bcrypt.hash(plainPassword, 12);         // 12 salt rounds: a good default
const isMatch = await bcrypt.compare(loginAttempt, hash);  // true or false
```

Common pattern with Mongoose:

```js
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;              // only hash when the password changed
  this.password = await bcrypt.hash(this.password, 12);   // replace plain text with the hash
});
```

> **Note:** `bcrypt` is a native (C++) module and compiles on install. If you ever hit build errors on a particular machine or host, `bcryptjs` is a pure-JavaScript drop-in alternative (slower, but no compilation).

### `jsonwebtoken`
**What it is:** Creates (`sign`) and validates (`verify`) **JSON Web Tokens**: signed strings that prove who a user is.

**Why you need it:** After login, the server issues a token; the React app sends it back on each request (usually in the `Authorization: Bearer <token>` header or an HTTP-only cookie), so the API stays stateless.

```js
const jwt = require('jsonwebtoken');

// On login
const token = jwt.sign(
  { id: user._id, role: user.role },  // payload: keep it small, never put secrets in it
  process.env.JWT_SECRET,
  { expiresIn: '1d' }                 // token lifetime
);

// In a "protect" middleware
const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid or expired
req.user = decoded;                                        // make the user available to routes
```

> A JWT payload is **encoded, not encrypted**: anyone can read it. The signature only stops it being tampered with.

---

## 5. Security Middleware

### `cors`
**What it is:** Middleware that sets **Cross-Origin Resource Sharing** headers.

**Why you need it:** Browsers block requests from one origin (e.g. your React dev server on `http://localhost:5173`) to another (your API on `http://localhost:5000`) unless the API explicitly allows it.

```js
const cors = require('cors');

app.use(cors({
  origin: process.env.CLIENT_URL, // only allow your frontend, not '*'
  credentials: true,              // needed if you send cookies
}));
```

### `helmet`
**What it is:** A bundle of small middlewares that set security-related HTTP headers (Content-Security-Policy, X-Content-Type-Options, Strict-Transport-Security, and more) and remove `X-Powered-By: Express`.

**Why you need it:** It is a one-line defence against common attacks such as clickjacking, MIME sniffing and some XSS vectors.

```js
const helmet = require('helmet');
app.use(helmet()); // register early, before your routes
```

> If you serve uploaded images to a frontend on a different origin, you may need to relax `crossOriginResourcePolicy`:
> `app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));`

### `express-rate-limit`
**What it is:** Middleware that caps how many requests a single IP can make within a time window.

**Why you need it:** It protects login and registration routes from brute-force password guessing, and the whole API from abuse or accidental request floods.

```js
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15-minute window
  limit: 10,                  // max 10 requests per IP per window
  standardHeaders: 'draft-8', // send RateLimit headers to the client
  legacyHeaders: false,       // drop the old X-RateLimit-* headers
  message: { message: 'Too many attempts, please try again later.' },
});

app.use('/api/auth', authLimiter); // apply only to auth routes
```

> **Behind a proxy?** On Render, Railway, Heroku and similar hosts, add `app.set('trust proxy', 1)` so the limiter sees the real client IP instead of the proxy's.

---

## 6. File Uploads & Images

### `multer`
**What it is:** Middleware for handling `multipart/form-data`, the format browsers use when a form uploads files.

**Why you need it:** `express.json()` cannot read file uploads. Multer parses them and puts the file on `req.file` (single) or `req.files` (multiple).

```js
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),        // keep the file in RAM as a Buffer (ideal for sharp)
  limits: { fileSize: 5 * 1024 * 1024 },  // 5 MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true); // accept images
    else cb(new Error('Only image files are allowed'));     // reject everything else
  },
});

router.post('/products', upload.single('image'), createProduct); // field name must match the form
```

### `sharp`
**What it is:** A very fast image-processing library (built on libvips) for resizing, cropping, compressing and converting images.

**Why you need it:** User uploads are often huge phone photos. Sharp shrinks them and converts them to efficient formats like WebP before you store them.

```js
const sharp = require('sharp');

await sharp(req.file.buffer)                   // buffer from multer.memoryStorage()
  .resize(800, 800, { fit: 'inside' })         // max 800×800, keeps aspect ratio
  .webp({ quality: 80 })                       // convert to WebP at 80% quality
  .toFile(`uploads/${Date.now()}.webp`);       // or .toBuffer() to send to cloud storage
```

> Like `bcrypt`, `sharp` ships native binaries. If you develop on one OS and deploy on another, run `npm install` on the target environment rather than copying `node_modules`.

**How multer and sharp work together:**

```
Browser form ──► multer (parses upload → req.file.buffer) ──► sharp (resize/convert) ──► disk or cloud ──► save URL in MongoDB via mongoose
```

---

## 7. Development Tooling

### `nodemon`
**What it is:** A development tool that watches your files and **restarts the Node server automatically** whenever you save a change.

**Why you need it:** It saves you from stopping and restarting the server manually after every edit.

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

> ⚠️ **Recommendation:** `nodemon` is only needed while developing, so it belongs in **`devDependencies`**, not `dependencies`. That keeps your production install smaller:
>
> ```bash
> npm uninstall nodemon
> npm install --save-dev nodemon
> ```
>
> Also note that Node.js now has a built-in watch mode (`node --watch server.js`), which covers the basic use case without any package.

---

## How They Fit Together

A typical `server.js` order for this stack:

```js
require('dotenv').config();                 // 1. load env vars first
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

app.set('trust proxy', 1);                  // 2. needed behind a hosting proxy
app.use(helmet());                          // 3. security headers
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true })); // 4. allow the frontend
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));         // 5. global rate limit
app.use(express.json());                    // 6. parse JSON bodies

app.use('/api/auth', require('./routes/authRoutes'));       // bcrypt + jsonwebtoken live here
app.use('/api/products', require('./routes/productRoutes')); // multer + sharp live here

app.use((err, req, res, next) => {          // 7. central error handler (Express 5 forwards async errors here)
  res.status(err.status || 500).json({ message: err.message });
});

mongoose.connect(process.env.MONGO_URI)     // 8. connect to the DB, then start listening
  .then(() => app.listen(process.env.PORT || 5000))
  .catch((err) => console.error(err));
```

---

## Install Commands

```bash
# Production dependencies
npm install bcrypt cors dotenv express express-rate-limit helmet jsonwebtoken mongoose multer sharp

# Development dependency
npm install --save-dev nodemon
```
