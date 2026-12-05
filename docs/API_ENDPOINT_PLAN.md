# API ENDPOINT PLAN

## API PROCESS

| **CLIENT** |--*Request*->| **API** | --Request--> |**SERVER**|

| **CLIENT** |<--*Response*-| **API** | <--*Response*-- |**SERVER**|

|||
|---|---|
|The Client sends a request to the API: | The client sends a request to an API endpoint with information such as the HTTP method, parameters, headers, and request body.| 
| API processes the request:|   The API validates the request and determines the required operation based on the provided information.|
| API communicates with the backend:| The API interacts with application logic, databases, or other services to process the request and obtain the required data.|
|API sends a response to the client: | The API returns the result to the client, usually with an HTTP status code and response data in a format such as JSON or XML.|
----
## TABLE OF CONTENTS
1. [OVERVIEW]
2. 

## 1. OVERVIEW

An API acts as an interface between a client and a server, allowing them to communicate and exchange data. API integration helps connect different systems, automate tasks, share data, and extend application functionality.
An `API` call is a request by a software application to access data or any other service from another application or any other server.
The term `API` can refer to many types of services, and developers have many choices for how their *`APIs`* are architected and what protocols and standards they use.

**REST API's**

`REST  APIs` use `JSON` (most common), `XML`, `HTML`, or plain text format. `REST APIs` are the most common APIs used across the web today. `HTTP` is an application-layer protocol for fetching resources such as `HTML` . REST is used for building APIs because it provides a simple, scalable, and standard way for applications to communicate over a network.
Uses standard HTTP operations such as GET, POST, PUT, PATCH, and DELETE to work with resources.

| **HTTP VERB** | **CRUD OPERATION** | **DESCRIPTION** |
|--------|-------|------|
| `POST` | *CREATE* | Used to submit data about a specific entity to the server |
| `GET` | *READ* | Used to fetch information from the database |
| `PUT` | *UPDATE* | Full replacement update of a resource on the database |
| `PATCH` | *UPDATE* | Partial update of a resource on the database |
| `DELETE` | *DELETE* | Deletes a specific resource |
<!-- LIST ALL ROUTES -->
### 1.1. ROUTERS

A *`router`* object is an instance of middleware and routes. The top-level express object has a Router() method that creates a new router object. 

```js
const express = require('express');//Express framework for building web applications
const router = express.Router();// Create Express router instance

module.exports = router;// Export the router to be used in other parts of the application
```

## 2. APPLICATION API SUMMARY

### 2.1. AUTH ROUTES

The router is mounted at **`/auth`** by [`app.js`](../server/app.js). 

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `POST` | `/auth/login`  | User login  | NONE | 
| `POST` | `/auth/register` | Create a new user |  NONE |
| `PATCH` | `/auth/setAdmin` | Upgrade the logged-in user to admin (OWNER, 21+, not banned, minimum account age, one-time offer). Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/declineAdmin` | Decline the one-time admin offer. Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/clearAdmin` | Remove admin status from the logged-in user (the offer is not offered again). Returns a new token and user | JWT (`checkJwtToken`) |

### 2.2. USER ROUTES

The router is mounted at **`/users`** by [`app.js`](../server/app.js). 

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `GET` | `/users/fetchUsers` | Fetch all users (summary fields plus verified alert count) | JWT + admin (`requireAdmin`) |
| `GET` | `/users/me` | Fetch the current user's profile | JWT |
| `GET` | `/users/fetchUser/:id` | Fetch a single user's full profile | JWT + admin (`requireAdmin`) |
| `PATCH` | `/users/editProfile` | Edit the current user's profile (identified by the JWT); only the fields sent are changed | JWT |
| `PATCH` | `/users/editPassword` | Change the current user's password (max 3 attempts per hour) | JWT |
| `PATCH` | `/users/ban/:id` | Ban a user (default 14 days). Admins cannot ban themselves or other admins | JWT + admin (`requireAdmin`) |
| `PATCH` | `/users/unban/:id` | Lift a user's ban | JWT + admin (`requireAdmin`) |
| `DELETE` | `/users/deleteUser/:id` | Delete the current user's profile. The `:id` must match the user in the JWT (403 otherwise). The user's alerts are kept | JWT |

### 2.3. ALERT ROUTES

The router is mounted at **`/alerts`** by [`app.js`](../server/app.js). 

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `GET` | `/alerts/categories` | Fetch active alert categories | JWT |
| `GET` | `/alerts/fetchPending?page&limit` | Fetch unverified (pending) alerts, paginated (limit max 50). Used by `ManageAlerts.js` | JWT + admin |
| `GET` | `/alerts/fetchVerified?page&limit` | Fetch verified alerts, paginated (limit max 50). Reporter hidden on anonymous alerts. Used by `Alerts.js` | JWT |
| `POST` | `/alerts/report` | Add a new alert/report an alert |JWT |
| `PATCH` | `/alerts/verify/:id` | Admin verification of a pending alert |JWT + admin |
| `PATCH` | `/alerts/confirm/:id` | Confirm a verified alert (once per user, not your own alert). Returns `{ success, message, confirmationCount }` | JWT |
| `PATCH` | `/alerts/unconfirm/:id` | Remove your own confirmation from an alert. Returns `{ success, message, confirmationCount }` | JWT |
| `DELETE` | `/alerts/delete/:id` | Delete an alert and its photos |JWT + admin |

List responses: `{ success, alerts, page, totalPages, total }`.

Each alert includes `confirmationCount`, `confirmedByMe` (the viewer already confirmed it) and `isOwnAlert` (the viewer reported it). The list of users who confirmed is never sent to the client.
