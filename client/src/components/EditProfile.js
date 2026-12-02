import React from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { MapPinHouse } from 'lucide-react';
export default function EditProfile(
  {currentUser}
) {
  return (
    <form id='editProfileForm'>
      <div id='formHeadingBlock'>
        <h3 id='formHeading'>EDIT PROFILE</h3>
      </div>
      <div id='editProfileInput'>
      {/* GROUP 1 */}
        <fieldset id='editProfileGroup1'>
        <legend>EDIT USERNAME AND FULL NAME</legend>
        {/* STACK 1:  */}
          <Stack gap={3} id='editProfileStack1'>
      <div className="p-2" id='editUsernameBlock'>
        <label className='editUserLabel'>EDIT USERNAME</label>
        <input
          className='input'
          placeholder={currentUser.username || 'USERNAME'}
          // name=''
          // value={}
          // onChange={}
          
        />
      </div>
      <div className="p-2" id='editFullNameBlock'>
        <label className='editUserLabel'>EDIT FULL NAME:</label>
        <div className='inputDiv'>
        <label className='editUserLabel' htmlFor='editFirstName' hidden>FIRST NAME:</label>
          <input
            className='input'
            id='editFirstName'
            placeholder={currentUser.fullName.firstName || 'FIRST NAME'}
            // name=''
            // value={}
            // onChange={}
          />
        </div>
        <div className='inputDiv'>
        <label className='editUserLabel' htmlFor='editLastName' hidden>LAST NAME:</label>
          <input
            className='input'
            id='editLastName'
            placeholder={currentUser.fullName.lastName || 'LAST NAME'}
            // name=''
            // value={}
            // onChange={}
          />
        </div>
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 2 */}
        <fieldset id='editProfileGroup2'>
          <legend>EDIT CONTACT DETAILS</legend>
          <Stack gap={3} id='editProfileStack2'>
      <div className="p-2" id='editContactBlock1'>
        <label className='editUserLabel'>EDIT EMAIL:</label>
        <input
          className='input'
          type='email'
          // name=''
          // value={}
          // onChange={}
        />
      </div>
      <div className="p-2" id='editContactBlock2'>
        <label className='editUserLabel'>EDIT CONTACT NUMBER:</label>
        <input
          className='input'
        />
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 3 */}
        <fieldset id='editProfileGroup3'>
          <legend><MapPinHouse/>EDIT USER ADDRESS</legend>
              <Stack gap={3} id='editProfileStack3'>
      <div className="p-2" id='editAddBlock1'>
        <label>STREET ADDRESS:</label>
        <textarea
        className='inputText'
        // name=''
        // value={}
        // onChange={}
          rows={3}
        />
      </div>
      <div className="p-2">
        <label className='editUserLabel'>CITY/TOWN:</label>
      </div>
      <div className="p-2">Third item</div>
    </Stack>
    <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>

        </fieldset>
      </div>
      <div>
         <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">
        <Button
        variant='warning'
        id='editProfileBtn'
        
        >
          EDIT USER
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        >
          CLEAR FORM
        </Button>
      </div>
    </Stack>
      </div>
    </form>
  )
}
