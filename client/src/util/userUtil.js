//State to hold the login form data
export const MAIN_USER_DATA = {
  username: '',
  password: '',
}
// Labels for the consentToShare fields on the user model
export const CONSENT_LABELS = {
  fullName: 'FULL NAME',
  contactDetails: 'CONTACT DETAILS',
  address: 'ADDRESS',
  residentialStatus: 'RESIDENTIAL STATUS',
}

//-----------AGE FUNCTIONS-----------
/* Age in whole years on today's date. A birthday that has not come round yet
this year has not been had, so the year difference is reduced by one.
Used by the registration form to hold users to a minimum age. */
export const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;// Nothing to work out an age from
    const dob = new Date(dateOfBirth);// Convert the date of birth into a Date object
    if (isNaN(dob.getTime())) return null;// An unreadable date has no age
    const now = new Date();// Get the current date
    let age = now.getFullYear() - dob.getFullYear();// Calculate age based on year difference
    const monthDifference = now.getMonth() - dob.getMonth();// Calculate month difference
    // If the user's birthday has not happened yet this year,
    if (monthDifference < 0 || (monthDifference === 0 && now.getDate() < dob.getDate())) {
        age--;// subtract 1 from the calculated age
    }
    return age;
};
/*===============================
ADMIN RULES
============================*/
export const ADMIN_STATUS = ['YES', 'NO']
/* Display values only: the server (server/util/userUtil.js) enforces the
admin rules and reports eligibility as currentUser.adminOfferAvailable.
Keep these in step with the server values */
// The time required before the user can register as admin
export const ADMIN_MIN_ACCOUNT_AGE_MS = 24 * 60 * 60 * 1000;// User for 1 day during development (3 months in production)

// Admin users take on other people's records, so they are held to a higher age
export const ADMIN_MIN_AGE = 21
export const USER_MIN_AGE = 16