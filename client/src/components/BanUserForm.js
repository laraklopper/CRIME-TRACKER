import React from 'react'
import '../css/componentCSS/AdminForms.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, RotateCcw } from 'lucide-react';

export default function BanUserForm({
  currentUser,
  submitUserBan
}) {

  const handleInputChange = (event) => {
    
  }
  // add window.confirm
    const handleSubmit = (event) => {
      event.preventDefault()
      submitUserBan()
    }
  return (
    <form id='banUserForm' 
    //method=''
    onSubmit={handleSubmit}
    aria-labelledby='formTitle'
    // aria-busy={}
    >
    <p className='visually-hidden' id='formTitle'>Admin only ban user form</p>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>BAN USER:</h3>
        </div>
        <div id='banUserFormInput'>
             <Stack gap={3} id='banUserStack1'>
      <div className="p-2">
        {/* Reason */}
        <label className='banUserLabel'>REASON:</label>
        <div className='formInputDiv'>
          <textarea
            className='inputText'
            required
            rows={3}
            // name=''
            // value={}
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='banDatesBlock'>
        {/* Date */}
        <label className='banUserLabel'>DATE:</label>
        <div className='banDateInputDiv'>
          <label className='banUserLabel'>BANNED AT</label>
          <div className='formInputDiv'>
          <input
          className='input'
          readOnly
          type='date'
          required
            // name=''
            // value={}//currentDate
            // ARIA ATTRIBUTES:
            aria-required='true'
            aria-readonly='true'
            aria-label='Input for ban date'
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>

          </div>
          
        </div>
        <div className='banDateInputDiv'>
          <label className='banUserLabel'>BANNED UNTIL:</label>
          <div className='formInputDiv'>
          {/* set default value to 14 days */}
 <input
            className='input'
            type='date'
            // defaultValue={}
            // name=''
            // value={}
            // onChange={}
            // ARIA ATTRIBUTES
          />
           <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
          </div>
         
        </div>
      </div>
      <div className="p-2" id='banByBlock'>
        {/* Banned by
        admin user username
         */}
         <label className='banUserLabel'>BANNED BY:</label>
         <div>
          <input
            className='input'
            // name=''
            value={currentUser.username}
          />
         </div>
      </div>
    </Stack>
        </div>
         <Stack gap={3} id='banUserStack2'>
      <div className="p-2" id='banUserBtnBlock1'>
        <Button
        variant='warning'
        id='banUserBtn'
        type='submit'
        // disabled={}
        // ARIA ATTRIBUTES:
        role='button'
        aria-label='Ban User button'
        // aria-disabled=''
        >
          BAN USER
        </Button>
      </div>
      <div className="p-2" id='banUserBtnBlock2'>
        <Button
        variant='danger'
        id='clearFormBtn'
        type='button'
        // onClick={}
        // disabled={}
        // ARIA ATTRIBUTES:
        aria-label='ClearFormBtn'
        // aria-disabled={}

        >
        <RotateCcw aria-hidden='true' focusable='false'/>CLEAR
        </Button>
      </div>
    </Stack>
    </form>
  )
}
