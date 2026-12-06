// AlertsMsg.js
import React from 'react'
import Stack from 'react-bootstrap/Stack';
export default function AlertsMsg({currentUser}) {
  return (
    <Stack gap={0.5} id='alertsDetailsStack'>
      <div className="p-1">
          <ul className='alertsInfoList'>
            <li>Unverified alerts are automatically deleted after 30 days if they are `low` or `medium`.</li>
            <li>If a users reputation is `75` and the alert severity is `high` the alert is automatically verified</li>
        </ul>
      </div>
      <div className="p-1">
         <ul className='alertsInfoList'>
            <li>Verified alerts are automatically deleted after 60 days if they are `low` or `medium`</li>
            <li>Verified alerts are automatically deleted after 90 days if they are `high`.</li>
        </ul>
      </div>
      {/* only display if it is an admin user */}
      {currentUser.isAdmin && (
      <div className="p-1">
        <ul className='alertsInfoList'>
            <li>if a users reputation is `50` and the alert severity is `low` or `medium` the alert is automatically verified</li>
            <li></li>
        </ul>
      </div>
      )}
    </Stack>
  )
}
