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
        <label>EDIT USERNAME AND FULL NAME</label>
        {/* STACK 1:  */}
          <Stack gap={3}>
      <div className="p-2">
        <label>EDIT USERNAME</label>
      </div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </fieldset>
      </div>
      <div>
         <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="vr" />
      <div className="p-2">Third item</div>
    </Stack>
      </div>
    </form>
  )
}
