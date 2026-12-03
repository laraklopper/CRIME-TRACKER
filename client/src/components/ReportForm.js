import React from 'react'
import '../css/componentCSS/ReportForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, Cctv, MapPin, RotateCcwIcon } from 'lucide-react';
export default function ReportForm(
    {   
        alertData,
        setAdletData,
        currentUser
    }
    ) {

    const clearForm = () => {
        const confirmClear = window.confirm(// Ask the user to confirm before clearing all input fields
            "Are you sure you want to clear the form?"
        );
        if (!confirmClear) return;
        setAdletData('')
    }
  return (
    <form id='addReportForm'>
            <p className='visually-hidden'>report alert form</p>

        <Stack gap={3} id='reportFormHeadStak'>
      
      <div className="p-2" id='formHeadingBlock'>
      <span className='formHeadingSpan'>
      <Cctv size={28} aria-hidden='true' focusable='false'/>
        <h3 id='formHeading'>REPORT ALERT</h3>
      </span>
      </div>
      <div className="p-2" id='reportFormText'>
        <span className='formTextSpan'>
            <p className='formDataText'>REPORT ANY ALERTS</p>
            <p className='formDataText'>REPORTS HAVE TO BE VERIFIED</p>
        </span>
      </div>
    </Stack>
        <div id='reportFormInput'>
            {/* GROUP 1: Title + DESCRIPTION + CATEGORY + SEVERITY */}
            <fieldset id='reportGroup1'>
            <legend>REPORT/ALERT DETAILS</legend>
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
            <legend><MapPin/>LOCATION</legend>
          <Stack direction="horizontal" gap={3} id='reportFormStack3'>
      <div className="p-2" id='reportLocationBlock'>
        <label className='reportLabel'>LOCATION:</label>
        <div className='formInputDiv'>
            <input
            className='input'
            id='reportLocationInput'
                required
                // placeholder=''
                // name=''
                value={alertData.location}
                // onChange={}
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
            </fieldset>
            {/* GROUP 3 */}
            <fieldset id='reportGroup3'>
            <legend>USER DATA</legend>
                  <Stack gap={3} id='reportFormStack3'>
      <div className="p-2" id='reportedByBlock'>
        <label className='reportLabel'>REPORTED BY:</label>

        <div className='formInputDiv'>
            <input
            className='input'
            readOnly
            name='username'
            value={currentUser.username}
            required
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='anonCheckBoxBlock'>
      {/* OPTIONAL */}
      <label className='reportLabel'>ANONYMOUS:</label>
        <input
            type='checkbox'
        />
      </div>
      <div className="p-2" id='reportedDateBlock'>
        <label className='reportLabel'>DATE:</label>
        <div className='formInputDiv'>
        {/* INSERT DATE REPORTED */}
            <input
                className='input'
                required
                readOnly
                type='date'
                // name='date'
                // value={}
                // onChange={}
                // ARIA ATTRIBUTES
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
            </fieldset>
            <fieldset id='reportGroup4'>
                <legend>OPTIONAL MEDIA DATA</legend>
                 <Stack direction="horizontal" gap={3} id='reportFormStack4'>
       <div className="p-2" id='mediaInputBlock'>
        <label className='reportLabel'>MEDIA:</label>
        <input
            type='file'
            className='input'
        />
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
            </fieldset>
        </div>
        <div id='reportGroup5'>
            <Stack direction="horizontal" gap={3} id='reportFormStack6'>
      {/* REQUIRED INFO */}
                <div className="p-2" id='requiredInfo'>
                    <p className='infoMsg' aria-live='polite' aria-hidden='true'>
                        <small><Asterisk color="#C22419" fontWeight={700} size={12} aria-hidden='true' focusable='false' /> Indicates required information</small>
                    </p></div>
      <div className="p-2 ms-auto">
        <Button
        variant='warning'
        id='addAlertBtn'
        type='submit'
        >
            ADD ALERT
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        onClick={clearForm}
        type='button'
        // disabled={}
        // ARIA ATTRIBUTES
        >
          <RotateCcwIcon fontWeight={700} aria-hidden='true' focusable='false'/>  CLEAR FORM
        </Button>
      </div>
    </Stack>
    <div></div>
        </div>
    </form>
  )
}
