import React from 'react'
import '../css/componentCSS/AddZoneForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import { useState } from 'react';

export default function AddZoneForm(
    {
        currentUser
    }
) {
    const [newZoneData, setNewZoneData] = useState({
        name: '',
        addedBy: '',
        zoneType: '',
        description: '',
        city: '',
        location: '',
        zoneManager: '',
    })
    
    //========JSX RENDERING============
  return (
    <form id='addZoneForm'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>ADD ZONE</h3>
        </div>
        <div id='newZoneInput'>
        {/* GROUP 1: NAME */}
            <fieldset id='addZoneGroup1'>
                   <Stack direction="horizontal" gap={3} id='addZoneStack1'>
      <div className="p-2">
        <div className='formInputDiv'>
            <label className='addZoneLabel' htmlFor='zoneNameInput'>ZONE NAME:</label>
            <input
                type='text'
                className='input'
                id='zoneNameInput'
                // name=''
                // value={}
                // onChange={}
                // ARIA ATTRIBUTES
            />
        </div>
      </div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="p-2">
            <label>ADDED BY:</label>
          <div>  
          <input className='input'
            readOnly
            value={currentUser.username}
          />
        </div>
      </div>
    </Stack>
            </fieldset>
            <fieldset id='addZoneGroup2'>

            </fieldset>

        </div>
        <div>
            
        </div>
    </form>
  )
}
