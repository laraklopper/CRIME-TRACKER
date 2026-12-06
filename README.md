# ACTIVE-ALERT

## OVERVIEW
Active-Alert is a is a full-stack Community Crime Alert Platform application built on MongoDB, Express.js, React and Node.js. The application allows  residents, neighbourhood watches and Community Policing Forums (CPFs) post and receive location-based crime alerts. 

### 1.1. TECHNOLOGY STACK

MERN stack is a powerful combination of technologies that allows developers to build full-stack web applications efficiently.
MERN Stack works by connecting the frontend, backend, and database to create a complete web application. Each technology plays a specific role in handling user interactions, processing data, and storing information.

| *TECHNOLOGY* | *PURPOSE* |
|---|----|
|**`MongoDB`**| Non-relational (document) database, accessed through the `Mongoose` ODM |
|**`Express.js`**| Web framework built on Node.js that simplifies backend development and API creation |
|**`React.js`**| Front-end library for building user interfaces |
|**`Node.js`**| JavaScript runtime environment |


### 1.2. TARGET-USERS

The target users are: 
- Neighbourhood watch groups,
- Community Policing Forums (CPFs), and 
- Residents


## 2. HOW TO RUN THE APPLICATION

A `proxy` (`http://localhost:3001`) is set in the front-end `package.json` so the React development server forwards API requests to the back end. The back end uses `nodemon` so the server restarts automatically when files change. The client and server folders must be run separately, each in its own terminal.

### 2.1. TERMINAL (`CLI`)
NPM (Node Package Manager) is the default package manager for Node.js.

**Install dependencies** *(first time only)*:
```bash
 cd server
 npm install
 ```
 ```bash
 cd client
 npm install
```

**Server (Express Back-End)** *(`runs on port 3001 by default`)*:
```bash
 cd server
 npm start
```

**Client (React Front-End)** *(`runs on port 3000 by default`)*:
```bash
 cd client
 npm start
```

### 2.2. Database connection

The application uses the `mongoose` package (an Object Data Modeling library) to connect to MongoDB and define schemas. It is installed in the back end (server) folder.

## 4. SECURITY

The application implements a defense-in-depth security strategy using:

- **Password hashing** with `bcryptjs` (10 salt rounds).
    - Passwords are only stored as plaintext while `NODE_ENV` is `development`. 
- **JWT authentication** - All routes except `/auth/login` and `/auth/register` require the JWT `token`.
- **Role-based access control (`RBAC`)** – 
- **Security headers** with `helmet` to guard against common web attacks (XSS, clickjacking, MIME sniffing, etc.), plus `CORS` rules.
- **Strong passwords** enforced at registration and on password updates. A new password must differ from the current one.
- **Rate limiting** with `express-rate-limit`:
- **Secret configuration** – environment variables are kept in the `.env` file (loaded with `dotenv`)

## 5. PRIVACY AND CONSENT

- Users must consent to admin users seeing their details (`adminDataConsent`) before an account can be created.
- This is checked by the register route **and** by the schema, so it cannot be skipped by sending a request outside the form.
- On registration users can also consent to what data other users can see.

- Admin routes only return the fields the admin page needs; passwords are never sent to the client.
- Server logs record user IDs and usernames for auditing, but never passwords or tokens.

---