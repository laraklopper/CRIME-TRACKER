//State to hold the login form data
export const MAIN_USER_DATA = {
  username: '',
  password: '',
}
/*===============================
ADMIN RULES
============================*/
export const ADMIN_STATUS = ['YES', 'NO']
/* The time the required before the user can 
register as admin */
export const ADMIN_MIN_ACCOUNT_AGE_MS = 24 * 60 * 60 * 1000;// User for 1 day during development (3 months in production)

// Admin users take on other people's records, so they are held to a higher age
export const ADMIN_MIN_AGE = 18
export const USER_MIN_AGE = 16