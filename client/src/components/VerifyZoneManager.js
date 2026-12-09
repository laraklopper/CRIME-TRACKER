import React, { useState } from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
/*Notification for user to verify/consent to being a zone manager*/
export default function VerifyZoneManager() {
    

    const rejectVerification = () => {
         const reject = window.confirm(// Ask the user to confirm before clearing rejecting
            "Are you sure you want to reject?"
        );
        
    }
  return (
    <Stack direction="horizontal" gap={3} id='verifyManagerStack'>
      <div className="p-2">
        <div className='formInputDiv'>
             <label className='formLabel'>VERIFY ZONE MANAGER</label>
        <input
            type='checkbox'
            on
        />
        </div>
      </div>
      <div className="p-2 ms-auto">      <Button
      variant='success'
      type='submit'
      id='verifyManagerBtn'
    //   disabled={}
    // ARIA ATTRIBUTES:
      >
        ACCEPT
      </Button></div>
      <div className="vr" style={{width: '1.5px'}}/>
      <div className="p-2">
         <Button
        variant='warning'
        id='clearFormBtn'
        type='button'
        // ARIA ATTRIBUTES:
        >
            REJECT
        </Button>
      </div>
    </Stack>
    
  )
}
