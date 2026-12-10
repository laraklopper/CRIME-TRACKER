import React, { useCallback} from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
/*Notification for user to verify/consent to being a zone manager*/
export default function VerifyZoneManager() {
    
    const verifyManager = useCallback (async () => {
        
    },[])
// add window.confirm for verification
    const rejectVerification = () => {
         const reject = window.confirm(// Ask the user to confirm before clearing rejecting
            "Are you sure you want to reject?"
        );
        if(!reject) return
        
    }
    const handleSubmit = (event) => {
      event.preventDefault()
      const accept = window.confirm(
        "Are you sure you want to register as zone manager?"
      )
      if (!accept) {
        return
      } else {
        verifyManager()
      }      
    }
  return (
    <form id='verifyManagerForm' onSubmit={handleSubmit} 
    // aria-labelledby=''
    // aria-busy={}
    >
  <Stack direction="horizontal" gap={3} id='verifyManagerStack'>
      <div className="p-2">
        <div className='formInputDiv'>
             <label className='formLabel'>REGISTER AS ZONE {/*zoneName */} MANAGER</label>
        <input
            type='checkbox'
            // checked={}
        />
        </div>
      </div>
      <div className="p-2 ms-auto">
        <Button
        variant='light'
        id='verifyManagerBtn'
        type='submit'
        >
          ACCEPT
        </Button>
      </div>
      <div className="vr" style={{width: '1.5px'}}/>
      <div className="p-2">
         <Button
        variant='warning'
        id='clearFormBtn'
        type='button'
        onClick={rejectVerification}
        // ARIA ATTRIBUTES:
        >
            REJECT
        </Button>
      </div>
    </Stack>
    </form>
  
    
  )
}
