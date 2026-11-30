/*auth endpoints : mounted at /auth by app.js
POST: /login - submit user login
POST: /register - submit registration to add a new user
PATCH: /setAdmin - upgrade user to admin (21+ and user for 1 day during development)
PATCH: /clearAdmin - remove admin status from the user
All passwords are saved in Plaintext for development,
auth/login auth/register routes do not require a <Bearer> header for user authorization*/