import React from 'react'
import '../css/componentCSS/ReportForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk } from 'lucide-react';
export default function ReportForm({currentUser}) {
  return (
    <form id='addReportForm'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>REPORT ALERT</h3>
        </div>
        <div id='reportFormInput'>
            {/* GROUP 1: Title + DESCRIPTION + CATEGORY + SEVERITY */}
            <fieldset id='reportGroup1'>
            {/* STACK 1 */}
                <Stack gap={3} id='reportFormStack1'>
      <div className="p-2" id='reportTitleBlock'>
            <label className='reportLabel'>TITLE:</label>
        <div className='formInputDiv'>
            <input
                className='input'
                required
                id='alertTitleInput'
                // name=''
                // value={}
                // onChange={}
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='reportCategoryBlock'>
      {/* Input or select? */}
        <label className='reportLabel'>CATEGORY:</label>
        <div className='formInputDiv'>
            <select
        className='input'>
            <option value={''}>SELECT</option>
        </select>
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
        
      </div>
      <div className="p-2"></div>
                 </Stack>
             {/* STACK 2 */}
             <Stack gap={3}>
      <div className="p-2" id='reportDescripBlock'>
        <label className='reportLabel'>DESCRIPTION:</label>
        <div className='formInputDiv'>
            <textarea
            required
                // name=''
                // value={}
                className='inputText'
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='reportSeverityBlock'>
      <label className='reportLabel'>SEVERITY:</label>
        <div className='formInputDiv'>
            <select 
            className='input'
            required
            // name=''
            // value={}
            >
                <option>SELECT</option>
            </select>
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
            </fieldset>
            {/* GROUP 2: LOCATION (fiels?) */}
            <fieldset id='reportGroup2'>
                <Stack gap={3} id='reportFormStack2'>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
            </fieldset>
            {/* GROUP 3 */}
            <fieldset id='reportGroup3'>
                  <Stack gap={3} id='reportFormStack3'>
      <div className="p-2">
        <label className='reportLabel'>REPORTED BY:</label>
        <div className='formInputDiv'>
            <input
            className='input'
            readOnly
            name='username'
            />
        </div>
      </div>
      <div className="p-2">
      <label className='reportLabel'>ANONYMOUS:</label>
        <input
            type='checkbox'
        />
      </div>
      <div className="p-2">
        <label className='reportLabel'>DATE:</label>
        <div className='formInputDiv'>
            <input
                className='input'
                required
                readOnly
                type='date'
                // name='date'
            />
        </div>
      </div>
    </Stack>
            </fieldset>
            <fieldset id='reportGroup4'>
                <legend>OPTIONAL MEDIA DATA</legend>
                 <Stack gap={3} id='reportStack4'>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
            </fieldset>
        </div>
        <div>
            <Stack direction="horizontal" gap={3}>
      <div className="p-2"></div>
      <div className="p-2 ms-auto">
        <Button>
            ADD ALERT
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        // onClick={}
        type='button'
        // disabled={}
        // ARIA ATTRIBUTES
        >
            CLEAR FORM
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
