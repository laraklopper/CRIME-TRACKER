/*userRoutes.js
mounted at /users by app.js
-GET: /fetchUsers - fetch all users (admin only)
-GET: /currentUser - fetch the current logged-in user (requires a valid JWT token in the Authorization header)
-PATCH: /editProfile/:id - update user information (current user only)
-PATCH: /editPassword/:id - edit user password (current user only)
- DELETE: /deleteUser/:id - delete a userProfile (current user only)
All routes require a valid JWT token in the Authorization header for user authorization, except for the auth/login and auth/register routes which are handled in authRoutes.js and do not require a <Bearer> header for user authorization.
*/
