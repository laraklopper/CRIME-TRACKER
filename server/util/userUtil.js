/*Basic email format: Regular expression for validating email formats*/
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
/*Regular expression for validating South African phone numbers
SA mobile: 0821234567 or +27821234567*/
const phoneRegex = /^(\+27|0)[6-8][0-9]{8}$/;
const PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape']

// Registration requirement (RegistrationForm.js)
const USER_MIN_AGE = 16;// All users must be 16 or older to register

// Admin requirements (AdminRegisForm.js)
const ADMIN_MIN_AGE = 21;// Admin users must be 21 or older
const ADMIN_MIN_ACCOUNT_AGE_MS = 24 * 60 * 60 * 1000;// User for 1 day during development (3 months in production)
/*Reputation changes (see docs/SCHEMAS.md). Applied by routes/alertRoutes.js
- ALERT_VERIFIED: PATCH /alerts/verify/:id
- ALERT_REJECTED: DELETE /alerts/delete/:id on a pending alert
- ALERT_CONFIRMED: PATCH /alerts/confirm/:id (reversed by PATCH /alerts/unconfirm/:id)*/
const REPUTATION = Object.freeze({
    ALERT_VERIFIED: 5,
    ALERT_REJECTED: -5,
    ALERT_CONFIRMED: 1,
});
module.exports= {emailRegex, phoneRegex, PROVINCES, ADMIN_MIN_AGE, ADMIN_MIN_ACCOUNT_AGE_MS, USER_MIN_AGE, REPUTATION}