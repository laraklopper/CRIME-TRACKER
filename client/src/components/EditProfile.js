import React from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/EditProfile.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { MapPinHouse } from 'lucide-react';
import { PROVINCES, residentStatus } from '../util/formUtil';
export default function EditProfile(
  {currentUser,
    profileLoading,
    editProfile,
    editProfileData,
    setEditProfileData
  }
) {

  const handleInputChange = (event) => {

  }

  const handleSubmit = (event) => {
    event.preventDefault()
    editProfile()
  }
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
          {/* STACK 2 */}
          <Stack gap={3} id='editProfileStack2'>
      <div className="p-2" id='editContactBlock1'>
        <label className='editUserLabel'>EDIT EMAIL:</label>
        <input
          className='input'
          type='email'
          placeholder={currentUser.contactDetails.email || 'EMAIL'}
          name='contactDetails.email'
          value={editProfileData.contactDetails.email}
          // onChange={}
        />
      </div>
      <div className="p-2" id='editContactBlock2'>
        <label className='editUserLabel' htmlFor='editContactNumberInput'>EDIT CONTACT NUMBER:</label>
        <input
          className='input'
          id='editContactNumberInput'
          name='contactDetails.contactNumber'
          value={editProfileData.contactDetails.contactNumber}
          // onClick={}
        />
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 3 */}
        <fieldset id='editProfileGroup3'>
          <legend><MapPinHouse/>EDIT USER ADDRESS</legend>
          {/* STACK 3 */}
              <Stack gap={3} id='editProfileStack3'>
      <div className="p-2" id='editAddBlock1'>
        <label className='editUserLabel'>EDIT STREET ADDRESS:</label>
        <textarea
        className='inputText'
        // name=''
        // value={}
        // onChange={}
          rows={3}
        />
      </div>
      <div className="p-2" id='editAddBlock2'>
        <label className='editUserLabel'>EDIT CITY/TOWN:</label>
        <input
        className='input'
        // id=''
// placeholder=''
        // name=''
        // value={}
      // onChange={}  
                />
      </div>
      <div className="p-2" id='editAddBlock3'>
        <label className='editUserLabel'>EDIT RESIDENTIAL STATUS:</label>
        <select
        className='input'
        // name=''
        // value={}
        // onChange={}

        >
          <option>SELECT</option>
          {residentStatus.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>
    </Stack>
    {/* STACK 4 */}
    <Stack gap={3} id='editProfileStack4'>
      <div className="p-2" id='editAddBlock4'>
        <label className='editUserLabel' hidden>LINE 2</label>
        <textarea
        className='inputText'
          // name=''
          // value={}
          rows={3}
        />
      </div>
      <div className="p-2" id='editAddBlock5'>
        <label className='editUserLabel'>EDIT PROVINCE:</label>
        <select
        className='input'
        // id=''
        // name=''
        // value={}
        // onChange={}
        >
          <option>SELECT</option>
          {PROVINCES.map ((prov) => (
            <option key={prov} value={prov}>{prov}</option>
          ))}
        </select>
      </div>
      <div className="p-2"/>
    </Stack>

        </fieldset>
        {/* GROUP 4 */}
        <fieldset id='editProfileGroup4'>
          <legend>Edit data consent</legend>
         {/* STACK 5 */}
           <Stack gap={3} direction="horizontal" id='editProfileStack'>
      <div className="p-2">
       <p className='editUserLabel'><u>I CONSENT TO ALL USERS KNOWING :</u></p>
       
      </div>
      <div className="p-2">
         <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel'>FULL NAME:</label>
          <input
          type='checkBox'/>
        </div>
        <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel'>CONTACT DETAILS</label>
             <input
          type='checkBox'
            
          />
        </div>
        <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel'>ADDRESS:</label>
          <input
          type='checkbox'/>
        </div>
      </div>
      <div className="p-2"></div>
    </Stack>
        </fieldset>
      </div>
      <div id='editProfileGroup5'>
         <Stack direction="horizontal" gap={3} id='editProfileStack6'>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">
        <Button
        variant='warning'
        id='editProfileBtn'
        type='submit'
        disabled={profileLoading}
        // ARIA ATTRIBUTES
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
