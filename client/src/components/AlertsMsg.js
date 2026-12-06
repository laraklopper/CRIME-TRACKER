import React from 'react'
import Stack from 'react-bootstrap/Stack';
export default function AlertsMsg({currentUser}) {
  return (
    <Stack gap={3} id='alertsDetailsStack'>
      <div className="p-2">
          <ul className='alertsInfoList'>
            <li>Unverified alerts are automatically deleted after 30 days if they are `low` or `medium`.</li>
            <li>If a users reputation is `75` and the alert severity is `high` the alert is automatically verified</li>
        </ul>
      </div>
      <div className="p-2">
         <ul className='alertsList'>
            <li>Verified alerts are automatically deleted after 60 days if they are `low` or `medium`</li>
            <li>Verified alerts are automatically deleted after 90 days if they are `high`.</li>
        </ul>
      </div>
      {currentUser.isAdmin && (
      <div className="p-2">
        <ul>
            <li>if a users reputation is `50` and the alert severity is `low` or `medium` the alert is automatically verified</li>
            <li></li>
        </ul>
      </div>
      )}

    </Stack>
  )
}
