import React from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
/*form for user to verify/consent to being a zone manager*/
export default function VerifyZoneManager() {
  return (
    <form id='verifyManagerForm'> 
        <div>
            <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='formLabel'>VERIFY ZONE MANAGER</label>
        <input
            type='checkbox'
        />
      </div>
      <div className="p-2">
      <Button
      variant='success'
      >
        ACCEPT
      </Button>
      </div>
      <div className="p-2">
        <Button
        variant='warning'
        >
            REJECT
        </Button>
      </div>
    </Stack>
        </div>

    </form>
  )
}
