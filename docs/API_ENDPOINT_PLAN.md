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
2. [APPLICATION API SUMMARY](#2-application-api-summary)
3. [AUTHENTICATION ROUTES](#3-authentication-routes)
4. [USER ROUTES](#4-user-routes)
5. [ALERT ROUTES](#5-alert-routes)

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


### 1.1. ROUTERS

A *`router`* object is an instance of middleware and routes. The top-level express object has a Router() method that creates a new router object. 

```js
const express = require('express');//Express framework for building web applications
const router = express.Router();// Create Express router instance

module.exports = router;// Export the router to be used in other parts of the application
```
|**ROUTER:**| **MOUNTED AT**|
|------|----------|
|*[authRoutes.js](../server/routes/authRoutes.js)*| /auth |
|*[userRoutes.js](../server/routes/userRoutes.js)*|/users|
|*[alertRoutes.js](../server/routes/alertRoutes.js)*|/alerts|
## 2. APPLICATION API SUMMARY

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `POST` | `/auth/login`  | User login  | NONE | 
| `POST` | `/auth/register` | Create a new user |  NONE |
| `PATCH` | `/auth/setAdmin` | Upgrade the logged-in user to admin (OWNER, 21+, not banned, minimum account age, one-time offer). Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/declineAdmin` | Decline the one-time admin offer. Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/clearAdmin` | Remove admin status from the logged-in user (the offer is not offered again). Returns a new token and user | JWT (`checkJwtToken`) |
| `GET` | `/users/fetchUsers` | Fetch all users (summary fields plus verified alert count) | JWT + admin (`requireAdmin`) |
| `GET` | `/users/me` | Fetch the current user's profile | JWT |
| `GET` | `/users/fetchUser/:id` | Fetch a single user's full profile | JWT + admin (`requireAdmin`) |
| `PATCH` | `/users/editProfile` | Edit the current user's profile (identified by the JWT); only the fields sent are changed | JWT |
| `PATCH` | `/users/editPassword` | Change the current user's password (max 3 attempts per hour) | JWT |
| `PATCH` | `/users/ban/:id` | Ban a user (default 14 days). Admins cannot ban themselves or other admins | JWT + admin (`requireAdmin`) |
| `PATCH` | `/users/unban/:id` | Lift a user's ban | JWT + admin (`requireAdmin`) |
| `DELETE` | `/users/deleteUser/:id` | Delete the current user's profile. The `:id` must match the user in the JWT (403 otherwise). The user's alerts are kept | JWT |
| `GET` | `/alerts/categories` | Fetch active alert categories (creates the default categories if none exist). Used by `ReportForm.js` | JWT |
| `GET` | `/alerts/categories/all` | Fetch every category, active and inactive (inactive first), each with `alertCount`. Used by `CategoryManager.js` | JWT + admin |
| `PATCH` | `/alerts/categories/:id/active` | Activate/deactivate a category. Body: `{ isActive: true \| false }`. The `Other` category cannot be deactivated | JWT + admin |
| `GET` | `/alerts/fetchPending?page&limit` | Fetch unverified (pending) alerts, paginated (limit max 50). Used by `ManageAlerts.js` | JWT + admin |
| `GET` | `/alerts/fetchVerified?page&limit` | Fetch verified alerts, paginated (limit max 50). Reporter hidden on anonymous alerts. Used by `Alerts.js` | JWT |
| `GET` | `/alerts/notifications` | New verified alerts in the user's city, plus unverified alert count and new categories for admins (see [5.2](#52-notifications)). Used by `Notifications.js` | JWT |
| `POST` | `/alerts/report` | Add a new alert/report an alert. Automatically verified if the reporter's reputation is high enough (see [5.1](#51-router-notes)) |JWT |
| `PATCH` | `/alerts/verify/:id` | Admin verification of a pending alert |JWT + admin |
| `PATCH` | `/alerts/confirm/:id` | Confirm a verified alert (once per user, not your own alert). Returns `{ success, message, confirmationCount }` | JWT |
| `PATCH` | `/alerts/unconfirm/:id` | Remove your own confirmation from an alert. Returns `{ success, message, confirmationCount }` | JWT |
| `DELETE` | `/alerts/delete/:id` | Delete an alert and its photos |JWT + admin |

## 3. AUTHENTICATION ROUTES

The router is mounted at **`/auth`** by [`app.js`](../server/app.js). 
**ROUTER:** *[authRoutes.js](../server/routes/authRoutes.js)*

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `POST` | `/auth/login`  | User login  | NONE | 
| `POST` | `/auth/register` | Create a new user |  NONE |
| `PATCH` | `/auth/setAdmin` | Upgrade the logged-in user to admin (OWNER, 21+, not banned, minimum account age, one-time offer). Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/declineAdmin` | Decline the one-time admin offer. Returns a new token and user | JWT (`checkJwtToken`) |
| `PATCH` | `/auth/clearAdmin` | Remove admin status from the logged-in user (the offer is not offered again). Returns a new token and user | JWT (`checkJwtToken`) |

### 3.1. ROUTER NOTES

**FOR ADMIN REGISTRATION *`/auth/setAdmin`* THE FOLLOWING REQUIREMENTS ARE REQUIRED:**
- The user is not an admin, has not used the one-time offer, 
- is a property OWNER
- is ADMIN_MIN_AGE (21) or older, 
- is not banned; and 
- has been a user for 3 months (1 day during development) 


## 4. USER ROUTES

The router is mounted at **`/users`** by [`app.js`](../server/app.js). 
**ROUTER:** *[userRoutes.js](../server/routes/userRoutes.js)*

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

### 4.1. ROUTER NOTES

A user profile can only be removed by the user to who the profile/account belongs to, an admin user can, however, ban a user from making reports if the user if, for example unreliable and makes false reports. The default length for the ban is 14 days or an admin user can specify how long the user is banned


## 5. ALERT ROUTES


The router is mounted at **`/alerts`** by [`app.js`](../server/app.js). 
**ROUTER:** *[alertRoutes.js](../server/routes/alertRoutes.js)*

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `GET` | `/alerts/categories` | Fetch active alert categories (creates the default categories if none exist). Used by `ReportForm.js` | JWT |
| `GET` | `/alerts/categories/all` | Fetch every category, active and inactive (inactive first), each with `alertCount`. Used by `CategoryManager.js` | JWT + admin |
| `PATCH` | `/alerts/categories/:id/active` | Activate/deactivate a category. Body: `{ isActive: true \| false }`. The `Other` category cannot be deactivated | JWT + admin |
| `GET` | `/alerts/fetchPending?page&limit` | Fetch unverified (pending) alerts, paginated (limit max 50). Used by `ManageAlerts.js` | JWT + admin |
| `GET` | `/alerts/fetchVerified?page&limit` | Fetch verified alerts, paginated (limit max 50). Reporter hidden on anonymous alerts. Used by `Alerts.js` | JWT |
| `GET` | `/alerts/notifications` | New verified alerts in the user's city, plus unverified alert count and new categories for admins (see [5.2](#52-notifications)). Used by `Notifications.js` | JWT |
| `POST` | `/alerts/report` | Add a new alert/report an alert. Automatically verified if the reporter's reputation is high enough (see [5.1](#51-router-notes)) |JWT |
| `PATCH` | `/alerts/verify/:id` | Admin verification of a pending alert |JWT + admin |
| `PATCH` | `/alerts/confirm/:id` | Confirm a verified alert (once per user, not your own alert). Returns `{ success, message, confirmationCount }` | JWT |
| `PATCH` | `/alerts/unconfirm/:id` | Remove your own confirmation from an alert. Returns `{ success, message, confirmationCount }` | JWT |
| `DELETE` | `/alerts/delete/:id` | Delete an alert and its photos |JWT + admin |


### 5.1. ROUTER NOTES

- List responses: `{ success, alerts, page, totalPages, total }`.
- Each alert includes `confirmationCount`, `confirmedByMe` (the viewer already confirmed it) and `isOwnAlert` (the viewer reported it)
- The list of users who confirmed is never sent to the client.

#### AUTOMATIC VERIFICATION

Applied by `POST /alerts/report` when the alert is saved (`AUTO_VERIFY_REPUTATION` in [alertRoutes.js](../server/routes/alertRoutes.js)).

| SEVERITY | MINIMUM REPORTER REPUTATION |
|---|---|
| `low` / `medium` | `50` or more |
| `high` | `75` or more |
| `critical` | Never automatically verified (always needs an admin) |

- Auto verified alerts are saved with `alertVerification.status: 'verified'` and `alertVerification.date`, but no `verifiedBy` (no admin verified them).
- Auto verified alerts do **not** earn the `ALERT_VERIFIED` reputation, so trusted users cannot farm reputation by posting alerts.
- The response `message` tells the reporter whether the alert was automatically verified or is waiting for admin verification.

#### AUTOMATIC ALERT REMOVAL

Run by `purgeExpiredAlerts()` in [alertRoutes.js](../server/routes/alertRoutes.js). [`app.js`](../server/app.js) calls `startAutoDelete()` once the database is connected; it runs immediately and then every 6 hours (`AUTO_DELETE_INTERVAL_MS`).

Days are counted from when the alert was reported (`createdAt`), see `AUTO_DELETE_DAYS`:

| SEVERITY | UNVERIFIED (`pending`) | VERIFIED |
|---|---|---|
| `low` / `medium` | 30 days | 60 days |
| `high` | 60 days | 90 days |
| `critical` | Never | Never |

- The alert's photos are removed from `uploads/alerts` along with the alert.
- Auto deleted alerts are **not** counted as rejected: the reporter's `rejectedAlerts` and `reputation` are not changed (only an admin `DELETE /alerts/delete/:id` on a pending alert counts as a rejection).

### 5.2. NOTIFICATIONS

`GET /alerts/notifications` is loaded by `loadNotifications()` in [Notifications.js](../client/src/pages/Notifications.js), together with `GET /zones/managerRequests`.

**RESPONSE:**

```json
{
  "success": true,
  "city": "Paarl",
  "cityAlerts": [
    {
      "_id": "...",
      "title": "...",
      "severity": "high",
      "address": "...",
      "alertDate": "...",
      "category": { "_id": "...", "name": "Burglary" },
      "alertVerification": { "date": "..." }
    }
  ],
  "cityAlertCount": 1,
  "admin": { "pendingAlerts": 3, "newCategories": [{ "_id": "...", "name": "...", "createdAt": "..." }] }
}
```

| FIELD | DESCRIPTION |
|---|---|
| `city` | The logged-in user's `address.city` |
| `cityAlerts` | Up to `MAX_NOTIFY_ALERTS` (10) alerts verified in the last `NOTIFY_ALERT_DAYS` (7) days whose `address` contains the user's city (case-insensitive), newest verification first. The user's own alerts are left out |
| `cityAlertCount` | Total number of alerts that match (can be more than `cityAlerts.length`) |
| `admin` | `null` for non-admin (or banned) users. For admins: `pendingAlerts` = number of unverified alerts, `newCategories` = inactive categories added in the last `NOTIFY_CATEGORY_DAYS` (30) days (e.g. from IF OTHER on `POST /alerts/report`) that are waiting for review |

- Alerts have no city field, so the city is matched against the readable `address` the reporter typed. Alerts without an address, or with an address that does not mention the city, are not included.
- The city name is escaped before it is used in the regex, so characters such as `.` or `(` are matched literally.
- The banned user notice on `Notifications.js` does not use this endpoint; it is read from `currentUser.ban` / `currentUser.isCurrentlyBanned` (`GET /users/me`).

| STATUS | WHEN |
|---|---|
| `200` | Notifications sent |
| `404` | User not found |
| `500` | Server error |
 
## 6. ZONE ROUTES

mounted at /zones by app.js
- GET : zones/fetchZones - fetch zones (admin: every zone, other users: active public zones)
- GET : zones/managerOptions?city=<city> - users living in the city/town who can manage a zone (admin only, used by AddZoneForm.js)
- GET : zones/managerRequests - zones the logged in user has been asked to manage and has not accepted yet (used by Notifications.js)
- POST : zones/addZone - add a new zone (admin only, used by AlertZones.js)
- PATCH : zones/acceptManager/:id - the requested user accepts being the zone manager (used by VerifyZoneManager.js)
- PATCH : zones/rejectManager/:id - the requested user rejects being the zone manager (used by VerifyZoneManager.js)

## 7. EXPORT ROUTES

The export route is part of the alerts router, mounted at **`/alerts`** by [`app.js`](../server/app.js).
**ROUTER:** *[alertRoutes.js](../server/routes/alertRoutes.js)*

| METHOD | ENDPOINT  | DESCRIPTION/PURPOSE | AUTH |
|--------|----------|------|---|
| `GET` | `/alerts/export?format&status&category&severity` | Download the alerts that match the filters as a CSV or Excel file, newest first. Used by `ExportAlerts.js` on `Notifications.js` | JWT + admin (`requireAdmin`) |

### 7.1. QUERY PARAMETERS

| PARAMETER | VALUES | REQUIRED |
|---|---|---|
| `format` | `csv` or `xlsx` | Yes |
| `status` | `verified` (default) or `pending` | No |
| `category` | Category `_id` | No (ignored if not a valid id) |
| `severity` | `low`, `medium`, `high` or `critical` | No (ignored if not a valid severity) |

### 7.2. ROUTER NOTES

- The request is sent by `exportAlerts(format)` in [Notifications.js](../client/src/pages/Notifications.js). It adds the filters applied to the alerts table (`FilterAlerts.js`), so the whole filtered list is exported, not just the current page. [ExportAlerts.js](../client/src/components/ExportAlerts.js) is only the form (format select and EXPORT button) and calls it through its `onExport` prop.
- The file is downloaded with `alertDownload()` in [alertUtil.js](../client/src/util/alertUtil.js), which sends the JWT and saves the file using the name from the `Content-Disposition` header (`<status>-alerts-YYYY-MM-DD.<format>`).
- `EXPORT_FORMATS` in [alertUtil.js](../client/src/util/alertUtil.js) must match `EXPORT_FORMATS` in [alertRoutes.js](../server/routes/alertRoutes.js).
- At most `MAX_EXPORT_ROWS` (5000) alerts are exported at a time.
- The export is for admins only, so the reporter's username is included even on anonymous alerts.
- Cells starting with `=`, `+`, `-` or `@` are prefixed with `'` to stop spreadsheet formula injection.
- CSV files start with a UTF-8 BOM so Excel shows special characters correctly.

| STATUS | WHEN |
|---|---|
| `200` | The file is sent |
| `400` | Invalid `format` or `status` |
| `404` | No alerts match the filters |
| `500` | Server error |

