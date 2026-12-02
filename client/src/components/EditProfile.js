import React from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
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
      <div className="p-2">
        <label className='editUserLabel'>EDIT FULL NAME:</label>
        <div className='inputDiv'>
          <input
            className='input'
            // name=''
            // value={}
            // onChange={}
          />
        </div>
        <div className='inputDiv'>
          <input/>
        </div>
      </div>
      <div className="p-2">Third item</div>
    </Stack>
        </fieldset>
        {/* GROUP 2 */}
        <fieldset id='editProfileGroup2'>
          <legend>CONTACT DETAILS</legend>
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
