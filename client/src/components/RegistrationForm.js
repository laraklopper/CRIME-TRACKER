import React from 'react'
import '../css/componentCSS/RegistrationForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, MapPinHouse } from 'lucide-react';

export default function RegistrationForm() {
  return (
    <form id='registrationForm'>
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
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
        <div className='formInputDiv'>
         <label className='regisLabel' htmlFor='' hidden>LAST NAME:</label>
        <input
            className='input'
            // id=''
            required
            autoComplete='family-name'
            placeholder='LAST NAME'
            // name=''
            // value={}
            // onChange={}
        />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
    {/* STACK 2 */}
 <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='regisLabel'>DATE OF BIRTH:</label>
        <div className='formInputDiv'>
        <input
        className='input'/>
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
        <div className='formInput'>
           <input
          className='input'
          required
          type='email'
            // id=''
            autoComplete='email'
            placeholder='EMAIL'
            // name=''
            // value={}
            // onChange={}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='regisPhoneBlock'>
        {/* CONTACT NUMBER */}
        <label className='regisLabel'>CONTACT NUMBER:</label>
        <div className='formInput'>
          <input
          className='input'
          required
          type='text'
            // id=''
            autoComplete='tel'
            placeholder='CONTACT NUMBER'
            // name=''
            // value={}
            // onChange={}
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
          <option>SELECT</option>
        </select>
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
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>

          </select>
        </div>
      </div>
      <div className="p-2"></div>
    </Stack>
        </fieldset>
        {/* GROUP 4: password consent checkboxes */}
        <fieldset id='regisGroup4'>
             <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='regisLabel'>PASSWORD:</label>
      </div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>

        </fieldset>

        </div>
        <div id='regisGroup5'>
          <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'>
          CLEAR FORM
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
