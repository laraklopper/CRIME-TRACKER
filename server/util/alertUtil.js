
/*AUTOMATIC VERIFICATION: minimum reporter reputation needed per severity.
'critical' is not listed, so critical alerts are never automatically verified*/
export const AUTO_VERIFY_REPUTATION = Object.freeze({ low: 50, medium: 50, high: 75 });

/*AUTOMATIC ALERT REMOVAL: days after the alert was reported (createdAt) before it is deleted.
'critical' is not listed, so critical alerts are never automatically deleted*/
export const AUTO_DELETE_DAYS = Object.freeze({
    pending: { low: 30, medium: 30, high: 60 },// unverified alerts
    verified: { low: 60, medium: 60, high: 90 },
});
export const AUTO_DELETE_INTERVAL_MS = 6 * 60 * 60 * 1000;// Check for expired alerts every 6 hours
