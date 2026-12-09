import React from 'react'
import Stack from 'react-bootstrap/Stack';
/*form for user to verify/consent to being a zone manager*/
export default function VerifyZoneManager() {
  return (
    <form id='verifyManagerForm'> 
        <div>
            <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </div>

    </form>
  )
}
