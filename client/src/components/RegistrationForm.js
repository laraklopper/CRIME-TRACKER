import React, { useState } from 'react'
import '../css/componentCSS/RegistrationForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, Eye, EyeOff, MapPinHouse, RotateCcw } from 'lucide-react';
import { PROVINCES, residentStatus } from '../util/formUtil';

export default function RegistrationForm({
  newUserData, setNewUserData, addUser, loading
}) {
  const [showPswd, setShowPswd] =useState(false)

   const handleInputChange = (event) => {
    const { name, value } = event.target;// Get the input name and value from the changed field
    if (name.includes('.')) {// Check if the input name represents a nested object field
      const [parent, field] = name.split('.');// Split the field name into parent and child keys
      setNewUserData((prevState) => ({// Update nested state without removing existing nested values
        ...prevState,
        [parent]: {// Update the parent object, such as fullName or preferences
          ...prevState[parent],
          [field]: value// Update only the specific nested field

        }
      }))
    } else {
      // Update normal top-level fields
      setNewUserData((prev) => ({  // Example: username, email, dateOfBirth, password
        ...prev,
        [name]: value
      }))
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault(e)
    addUser()
  }
    //Function to clear form
  const clearForm = () => {
    const confirmClear = window.confirm('Are you sure you want to clear the form? All entered data will be lost.');
    if (!confirmClear) return;
    setNewUserData('');
  }


  return (
    <form id='registrationForm' aria-busy={loading} onSubmit={handleSubmit}>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>SIGN IN</h3>
        </div>
        <div id='registrationInput'>
        {/* GROUP 1: username fullName date of birth */}
        <fieldset id='regisGroup1'>
        {/* STACK 1 */}
                <Stack gap={3} id='regisStack1'>
      <div className="p-2" id='regisUsernameBlock'>
      <label className='regisLabel'>USERNAME:</label>
        <div className='formInputDiv'>
          <input
            className='input'
            id='regisUsername'
            required
            placeholder='USERNAME'
            name='username'
            value={newUserData.username}
            onChange={handleInputChange}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='regisFullNameBlock'>
        <label className='regisLabel'>FULL NAME:</label>
        <div className='formInputDiv'>
          <label className='regisLabel' hidden>FIRST NAME:</label>
          <input
            className='input'
            id='regisFirstName'
            required
            placeholder='FIRST NAME'
            autoComplete='given-name'
            name='fullName.firstName'
            value={newUserData.fullName.firstName}
            onChange={handleInputChange}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
        <div className='formInputDiv'>
         <label className='regisLabel' htmlFor='regisLastName' hidden>LAST NAME:</label>
        <input
            className='input'
            id='regisLastName'
            required
            autoComplete='family-name'
            placeholder='LAST NAME'
            name='fullName.lastName'
            value={newUserData.fullName.lastName}
            // onChange={}
        />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
    {/* STACK 2 */}
 <Stack direction="horizontal" gap={3}>
      <div className="p-2" id='regisDateOfBirthBlock'>
        <label className='regisLabel'>DATE OF BIRTH:</label>
        <div className='formInputDiv'>
        <input
        className='input'
          type='date'
          required
          name='dateOfBirth'
          value={newUserData.dateOfBirth}
          onChange={handleInputChange}
        />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"></div>
           <div className="p-2">
        <p className='inputMsg'>USERS MUST BE AT LEAST 16 YEARS OLD</p>
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 2: Contact details */}
        <fieldset id='regisGroup2'>
        <legend>CONTACT DETAILS</legend>
        {/* STACK 3 */}
            <Stack gap={3} id='regisStack3'>
      <div className="p-2" id='regisEmailBlock'>
        <label className='regisLabel'>EMAIL:</label>
        <div className='formInputDiv'>
           <input
          className='input'
          required
          type='email'
            // id=''
            autoComplete='email'
            placeholder='EMAIL'
            name='contactDetails.email'
            value={newUserData.contactDetails.email}
            onChange={handleInputChange}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='regisPhoneBlock'>
        {/* CONTACT NUMBER */}
        <label className='regisLabel'>CONTACT NUMBER:</label>
        <div className='formInputDiv'>
          <input
          className='input'
          required
          type='text'
            id='regisContactNumber'
            autoComplete='tel'
            placeholder='CONTACT NUMBER'
            name='contactDetails.contactNumber'
            value={newUserData.contactDetails.contactNumber}
            onChange={handleInputChange}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 3: ADDRESS + RESIDENTIAL STATUS */}
        <fieldset id='regisGroup3'>
        <legend><MapPinHouse/> ADDRESS</legend>
        {/* STACK 4 */}
             <Stack gap={3} id='regisStack4'>
         <div className="p-2" id='regisAddBlock1'>
        <label className='regisLabel'>STREET:</label>
        <div className='textInputDiv'>
              <textarea 
            className='inputText'
            rows={3}
            // name=''
            // value={}
        />
         <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
</div>
            <div className="p-2" id='regisAddBlock2'>
          <label className='regisLabel'>CITY/TOWN:</label>
      <div className='formInputDiv'>
      <input
        className='input'
        // id=''
        placeholder='CITY/TOWN'
        required
        // autoComplete=''
        // name=''
        // value={}
        // onChange={}
      />
      <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
      </div>
      </div>
      <div className="p-2" id='regisAddBlock3'>
        <label className='regisLabel'>RESIDENTIAL STATUS:</label>
        <select
        className='input'
        // id=''
        // name=''
        // value={}
        // onChange={}
        >
          <option value={''}>SELECT</option>
          {residentStatus.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
      </div>
    </Stack>
    {/* STACK 5 */}
            <Stack gap={3} id='regisStack5'>
      <div className="p-2" id='regisAddBlock4'>
      <label className='regisLabel'>LINE 2:</label>
        <textarea/>
      </div>
      <div className="p-2" id='regisAddBlock5'>
        <label className='regisLabel'>PROVINCE:</label>
        <div className='formInputDiv'>
          <select
          className='input'
          // name=''
          // value={}
          >
            <option>SELECT</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2"></div>
    </Stack>
        </fieldset>
        {/* GROUP 4: password consent checkboxes */}
        <fieldset id='regisGroup4'>
        {/* STACK 6 */}
             <Stack direction="horizontal" gap={3} id='regisStack6'>
      <div className="p-2" id='regisPswdBlock'>
        <label className='regisLabel'>PASSWORD:</label>
        <div className='formInputDiv'>
          <input
          className='input'
            type='password'
            id='regisPassword'
            required
            placeholder='PASSWORD'
            name='password'
            value={newUserData.password}
            onChange={handleInputChange}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>

        </div>
        <Button
        variant='warning'
        id='showRegisPswdBtn'
        onClick={() => setShowPswd(!showPswd)}
        >
          {showPswd ? (
            <EyeOff/>
          ):(
            <Eye/>
          )}
        </Button>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2">
        <p className='inputMsg'>PASSWORD MUST BE AT LEAST 8 CHARACTERS LONG AND <br/>CONTAIN AT LEAST ONE SPECIAL CHARACTER.</p>
      </div>
    </Stack>
        </fieldset>
        <fieldset id='regisGroup5'>
        <legend>DATA CONSENT</legend>
         {/* STACK 7 */}
    <Stack  gap={3} id='regisStack7'>
      <div className="p-2" id='regisCheckBlock1'>
        <label className='regisLabel'><u>I CONSENT TO ALL USERS KNOWING:</u></label>
      <div className='regisCheckBoxDiv'>
      <label className='regisLabel'>FULL NAME</label>
            <input 
            type='checkbox'
            required
            // name=''
            // checked
            // onChange={}
            />
      </div>
  
      <div className='regisCheckBoxDiv'>
      <label className='regisLabel'>CONTACT DETAILS:</label>
            <input 
            type='checkbox'
            />
      </div>
      <div className='regisCheckBoxDiv'>
      <label className='regisLabel'>ADDRESS</label>
            <input 
            type='checkbox'
            />  
      </div> 
      </div>
      <div className="p-2" id='regisCheckBlock2'>
        <label className='regisLabel'>I CONSENT TO ADMIN USERS KNOWING MY NAME, CONTACT DETAILS, ADDRESS AND RESIDENTIAL STATUS:</label>
        <input 
          type='checkbox'
          required
          // name=''  
        // checked
        // onChange={}
        aria-required='true'
        aria-label='I consent to admin users knowing my name, contact details, address and residential status'
        />
                    <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>

      </div>
    </Stack>
   
        
        </fieldset>
        </div>
        {/* END OF INPUT */}
        <div id='regisGroup6'>
          <Stack direction="horizontal" gap={3} id='regisStack8'>
      <div className="p-2">
            <p className='infoMsg' aria-live='polite' aria-hidden='true'>
              <small><Asterisk color="#C22419" fontWeight={700} size={12} aria-hidden='true' focusable='false' /> Indicates required information</small>
            </p>
          </div>
      <div className="p-2 ms-auto">
        <Button
        variant='light'
        id='regisBtn'
        type='submit'
        disabled={loading}
        role='button'
        aria-label={loading ? 'REGISTERING...' : 'REGISTER'}
        aria-disabled={loading}
        >
          {loading ? 'REGISTERING...' : 'REGISTER'}
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        onClick={clearForm}
        disabled={loading}
        >
         <RotateCcw aria-hidden='true' focusable='false'/> CLEAR FORM
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
