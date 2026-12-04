import React from 'react'
import Stack from 'react-bootstrap/Stack';

export default function BanUserForm() {
  return (
    <form>
        <div>
            <h3>BAN USER:</h3>
        </div>
        <div>
             <Stack gap={3}>
      <div className="p-2">
        {/* Reason */}
      </div>
      <div className="p-2">
        {/* Date */}
      </div>
      <div className="p-2">
        {/* Banned by
        admin user username
         */}
      </div>
    </Stack>
        </div>
    </form>
  )
}
