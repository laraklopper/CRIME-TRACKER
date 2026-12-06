// AlertsMsg.js
// Explains the automatic verification and removal rules (see docs/API_ENDPOINT_PLAN.md, 5.1. ROUTER NOTES).
// Values must match AUTO_VERIFY_REPUTATION and AUTO_DELETE_DAYS in server/routes/alertRoutes.js
import React from 'react'
import Stack from 'react-bootstrap/Stack';
export default function AlertsMsg({currentUser}) {
  return (
    <Stack gap={0.5} id='alertsDetailsStack'>
      {/* AUTOMATIC VERIFICATION */}
      <div className="p-1">
          <ul className='alertsInfoList'>
            <li>If a user's reputation is <strong>50</strong> or more and the alert severity is <strong>LOW</strong> or <strong>MEDIUM</strong>, the alert is automatically verified.</li>
            <li>If a user's reputation is <strong>75</strong> or more and the alert severity is <strong>HIGH</strong>, the alert is automatically verified.</li>
            <li><strong>CRITICAL</strong> alerts are never automatically verified and always need an admin.</li>
        </ul>
      </div>
      {/* AUTOMATIC ALERT REMOVAL (days counted from when the alert was reported) */}
      <div className="p-1">
         <ul className='alertsInfoList'>
            <li>Unverified alerts are automatically deleted after <strong>30 days</strong> if they are <strong>LOW</strong> or <strong>MEDIUM</strong>, and after <strong>60 days</strong> if they are <strong>HIGH</strong>.</li>
            <li>Verified alerts are automatically deleted after <strong>60 days</strong> if they are <strong>LOW</strong> or <strong>MEDIUM</strong>, and after <strong>90 days</strong> if they are <strong>HIGH</strong>.</li>
            <li><strong>CRITICAL</strong> alerts are never automatically deleted.</li>
        </ul>
      </div>
      {/* only display if it is an admin user */}
      {currentUser?.admin === true && (
      <div className="p-1">
        <ul className='alertsInfoList'>
            <li>Automatically verified alerts have no admin listed under verified by.</li>
            <li>Deleting an unverified alert counts as rejecting it: the reporter's rejected alerts go up by 1 and they lose reputation.</li>
            <li>Alerts removed automatically are not counted as rejected and do not change the reporter's reputation.</li>
        </ul>
      </div>
      )}
    </Stack>
  )
}
