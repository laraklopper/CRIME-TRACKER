import React from 'react'
import '../css/componentCSS/RegistrationForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { MapPinHouse } from 'lucide-react';

export default function RegistrationForm() {
  return (
    <form id='registrationForm'>
        <div className='formHeadingBlock'>
            <h3>SIGN IN</h3>
        </div>
        <div id='registrationInput'>
        {/* GROUP 1: username fullName date of birth */}
        <fieldset>
        {/* STACK 1 */}
                <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
    {/* STACK 2 */}
 <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </fieldset>
        {/* GROUP 2: Contact details */}
        <fieldset>
        {/* STACK 3 */}
            <Stack gap={3}>
      <div className="p-2">
        <label>EMAIL:</label>
      </div>
      <div className="p-2">
        {/* CONTACT NUMBER */}
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 3: ADDRESS + RESIDENTIAL STATUS */}
        <fieldset id='regisGroup1'>
        <legend><MapPinHouse/></legend>
        {/* STACK 4 */}
             <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
    {/* STACK 5 */}
            <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </fieldset>
        {/* GROUP 4: password consent checkboxes */}
        <fieldset>
             <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='regisLabel'>PASSWORD:</label>
      </div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>

        </fieldset>

        </div>
        <div id='loginBtnBlock'>
            <Button>
                
            </Button>

        </div>
    </form>
  )
}
