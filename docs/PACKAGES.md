# PACKAGES/DEPENDENCIES

## TABLE OF CONTENTS
1. [NODE PACKAGE MANAGER (NPM)]()
    - [1.1. NPM COMMANDS](#11-npm-commands)
2. [SERVER-SIDE(BACK-END) PACKAGES/DEPENDENCIES]()    
    - [2.1. CORE FRAMEWORK]()
3. []
    - [3.1. CORE FRAMEWORK]()
4. []
## 1. NODE PACKAGE MANAGER (NPM)

`NPM (Node Package Manager)` is the default package manager for Node.js. It is used to install, manage, and share JavaScript packages. Each layer of this application (client and server) has its own `package.json` file that lists its dependencies.

### 1.1. NPM COMMANDS

| **COMMAND** | **PURPOSE** |
|---|---|
| `npm init` | Initialises a new Node.js project and creates a package.json file interactively, which stores metadata and dependencies for the project. |
| `npm install` | Installs all the dependencies listed in the package.json file for your project. This command reads the package.json and installs the necessary packages in a folder called node_modules. |
| `npm install <package_name>` | Installs a specific package as a project dependency. For example, `npm install express` installs the Express framework. |
| `npm install <package_name> --save-dev` | Installs a package as a development dependency. Development dependencies are used during the development process but are not required in the production environment. The `--save-dev` flag saves the package in the devDependencies section of the package.json file. |
| `npm uninstall <package_name>` | Uninstalls a package from the project. |
| `npm update` | Updates all the packages in your project to their latest versions, respecting the version range specified in package.json. |
| `npm update <package_name>` | Updates a specific package to its latest version. |
| `npm outdated` | Checks for outdated packages in your project. |
| `npm run <script_name>` | Executes a script defined in the scripts section of the package.json file. Common scripts include start, test, and build. |
| `npm publish` | Publishes your package to the npm registry, making it available for others to install and use. |
| `npm search <package_name>` | Searches the npm registry for packages matching the given name. |
| `npm info <package_name>` | Displays detailed information about a package. |
| `npm test` | Tests a package. |
| `npm stop` | Stops a package. |
| `node -v` | Check if Node.js & npm are installed correctly (e.g. v20.11.0). |
| `npm -v` | Check the version of npm. |

---



## 2. SERVER-SIDE(BACK-END) PACKAGES/DEPENDENCIES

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

#### `package.json`
```json
{
  "name": "server",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "start": "nodemon app.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "express-rate-limit": "^8.7.5",
    "helmet": "^8.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.1",
    "multer": "^2.5.0",
    "sharp": "^0.35.6"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}
```

### 2.1. CORE FRAMEWORK

#### `express`
```bash
npm install express
```
#### `mongoose`
```bash
npm install mongoose
```
#### `dotenv`

#### `bcrypt`

#### `jsonwebtoken`

#### `cors`

#### `helmet`

#### `express-rate-limit`

#### `multer`

#### `sharp`

## 3. CLIENT-SIDE(FRONT-END) PACKAGES/DEPENDENCIES

| _PACKAGE_ | _CLI / TERMINAL_ | _PURPOSE_ | 
|-----------|-----------------|-----------|
|  React | `npx create-react-app@latest client` |Core React library for building UIs |
| react-bootstrap |`npm install react-bootstap bootstrap`|Bootstrap components built for React|
| lucide-react | `npm install lucide-react` ||
| react-dom | `npm install react-dom` | React DOM rendering and mounting | 19.2.6 |
| react-router | `npm install react-router` | Core routing library providing hooks such as `useNavigate` and `useParams` |
| react-dom | `npm install --save react-router-dom@latest` | React DOM rendering and mounting | 19.2.6 |

`package.json`
```json
{
  "name": "client",
  "version": "0.1.0",
  "private": true,
  "proxy": "http://localhost:3001",
  "dependencies": {
    "@testing-library/dom": "^10.4.2",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.3",
    "@testing-library/user-event": "^13.5.0",
    "bootstrap": "^5.3.9",
    "lucide-react": "^1.84.0",
    "react": "^19.3.1",
    "react-bootstrap": "^2.10.10",
    "react-dom": "^19.3.1",
    "react-router-dom": "^7.18.7",
    "react-scripts": "5.0.1",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}

```
### 3.1. CORE FRAMEWORK

####  ``

<!-- uppercase heading -->
## 4. dependencies vs devDependencies

Dependencies are packages your app needs to run. devDependencies are packages you 
only need while building, testing or developing it.


### 4.1. SERVER SIDE


### 4.2. CLIENT SIDE

