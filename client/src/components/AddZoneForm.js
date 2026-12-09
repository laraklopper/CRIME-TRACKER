import React, { useState } from 'react'
import '../css/componentCSS/AddZoneForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';

export default function AddZoneForm(
    {
        currentUser
    }
) {
    const [newZoneData, setNewZoneData] = useState({
        zoneName: '',
        zoneDetails: {
          zoneType: '',
        description: '',
        isPublic: true,
        },
        locationDetails:{
          location: '',
          city: '',
        },
        zoneManager: '',
        isActive: true,
        addedBy: currentUser.Username,
    })
    
    //========JSX RENDERING============
  return (
    <form id='addZoneForm'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>ADD ZONE</h3>
        </div>
        <div id='newZoneInput'>
        {/* GROUP 1: NAME + ADDED BY */}
            <fieldset id='addZoneGroup1'>
                   <Stack direction="horizontal" gap={3} id='addZoneStack1'>
      <div className="p-2">
        
            <label className='addZoneLabel' htmlFor='zoneNameInput'>ZONE NAME:</label>
            <div className='formInputDiv'>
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
      <div className="p-2 ms-auto"></div>
      <div className="p-2">
            <label className='addZoneLabel'>ADDED BY:</label>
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
