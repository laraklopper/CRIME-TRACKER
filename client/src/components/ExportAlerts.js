import React, { useCallback, useState } from 'react'
import '../css/componentCSS/ExportForms.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';

export default function ExportAlerts(
  {//PROPS PASSED FROM PARENT COMPONENT()
    setError

  }
) {
  const [format, setFormat] = useState('')

  const exportAlerts = useCallback(async () => {
    try {
      
    } catch (error) {
      
    }
  },[])
  return (
    <form id='exportForm' method='GET'>  
        <p className='visually-hidden'>Export alerts form</p>
        <div id='exportFormInput'>
             <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='formLabel' htmlFor='exportFormatSelect'>CHOOSE EXPORT FORMAT:</label>
      </div>
      <div className="p-2 ms-auto">
      <select
      className='input'
      // name=''
      // value={}
      // onChange={}
      // ARIA ATTRIBUTES:
      >
        <option value=''>SELECT</option>
        <option value='csv'>CSV (.csv)</option>
        <option value='xlsx'>EXCEL (.xlsx)</option>
      </select>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button 
        variant='light' 
        id='exportBtn' 
        type='submit' 
        // disabled={}
        >EXPORT</Button>
      </div>
    </Stack>

        </div>
   
    </form>
  )
}
