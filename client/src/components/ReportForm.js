import React from 'react'
import '../css/componentCSS/ReportForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, Cctv, MapPin, RotateCcwIcon } from 'lucide-react';
import { ALERT_BODY, SEVERITIES } from '../util/alertUtil';

//ReportForm function component
export default function ReportForm(//Export default ReportForm.js function component
    {//PROPS PASSED FROM PARENT COMPONENT(Report.js)   
        alertData,
        setAdlertData,
        currentUser,
        addAlert,
        loadingAlert
    }
    ) {

        //=======EVENT LISTENERS======
        // Function to handleForm submission
        const handleSubmit = (event) =>{
            event.preventDefault()
            addAlert()
        }

        //Function to handleForm input changes
        const handleInputChange = (event) => {
            const { name, type, checked } = event.target;
            const value = type === 'checkbox' ? checked : event.target.value;
            setAdlertData((prev) => ({
                ...prev,
                [name]:value
            }))
        }
        // Function to clearForm
        const clearForm = () => {
        const confirmClear = window.confirm(// Ask the user to confirm before clearing all input fields
            "Are you sure you want to clear the form?"
        );
        if (!confirmClear) return;
        setAdlertData(ALERT_BODY)
    }

    //==============JSX RENDERING=============
  return (
    <form id='addReportForm' method='POST' onSubmit={handleSubmit} aria-busy={loadingAlert}>
    {/* -----------Screen Reader Heading---------------- */}
            <p className='visually-hidden'>report alert form</p>
            {/* --------HEADING----------- */}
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
    {/* ========FORM INPUT============== */}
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
                placeholder='TITLE'
                id='alertTitleInput'
                name='title'
                value={alertData.title}
                onChange={handleInputChange}
                // ARIA ATTRIBUTES:
                // aria-label=''
                aria-required='true'
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='reportCategoryBlock'>
      {/* Input or select? */}
        <label className='reportLabel'>CATEGORY:</label>
        <div className='formInputDiv'>
          <input
            className='input'
            placeholder='CATEGORY'
            name=''
            required
            onChange={handleInputChange}
          />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2"></div>
                 </Stack>
             {/* STACK 2 */}
             <Stack gap={3} id='reportFormStack2'>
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
            onChange={handleInputChange}
            >
                <option value={''}>SELECT</option>
                {SEVERITIES.map ((sever) => (
                    <option key={sever} value={sever}>{sever}</option>
                ))}
            </select>
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
            </fieldset>
            {/* GROUP 2: LOCATION*/}
            <fieldset id='reportGroup2'>
            <legend><MapPin/>LOCATION</legend>
          <Stack direction="horizontal" gap={3} id='reportFormStack3'>
      <div className="p-2" id='reportLocationBlock'>
        <label className='reportLabel' htmlFor=''>LOCATION:</label>
        <div className='formInputDiv'>
            <input
            className='input'
            id='reportLocationInput'
                required
                placeholder=''
                name='location'
                value={alertData.location}
                onChange={handleInputChange}
                // ARIA ATTRIBUTES:
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2">
      {/*  logitude and latitude */}
        <p className='inputMsg'>ADD THE GEOGRAPHIC LOCATION</p>
      </div>
    </Stack>
            </fieldset>
            {/* GROUP 3: REPORTED BY USERNAME + ANONYMOUS CHECKBOX + DATE */}
            <fieldset id='reportGroup3'>
            <legend>USER DATA</legend>
            {/* STACK 3 */}
            <Stack direction="horizontal" gap={3} id='reportFormStack3'>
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
      <label className='reportLabel' htmlFor='anonymousCheckbox'>ANONYMOUS:</label>
        <input
            type='checkbox'
            id='anonymousCheckbox'
            name='anonymous'
            checked={addAlert.anonymous}
            onChange={handleInputChange}
            // ARIA ATTRIBUTES:
            // aria-label=''
            aria-required='false'
        />
      </div>
      <div className="p-2 ms-auto">
        <p>REPORT CAN BE MADE ANONYMOUS</p>
      </div>
    </Stack>
    {/* STACK 4 */}
<Stack direction="horizontal" gap={3} id='reportFormStack4'>
       <div className="p-2" id='reportedDateBlock'>
        <label className='reportLabel'>DATE:</label>
        <div className='formInputDiv'>
        {/* INSERT DATE REPORTED */}
            <input
                className='input'
                required
                readOnly
                type='date'
                name='date'
                // value={}
                // onChange={}
                // ARIA ATTRIBUTES
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="p-2"/>
    </Stack>
            </fieldset>
            {/* GROUP 4 : OPTIONAL MEDIA DATA*/}
            <fieldset id='reportGroup4'>
                <legend>OPTIONAL MEDIA DATA</legend>
                {/* STACK 5 */}
                 <Stack direction="horizontal" gap={3} id='reportFormStack5'>
       <div className="p-2" id='mediaInputBlock'>
        <label className='reportLabel' htmlFor=''>MEDIA:</label>
        <input
            type='file'
            // id=''
            className='input'
            // name=''
            // value={}
            // onChange={}
        />
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2">
        <p className='inputMsg'>{/* Message regarding how many files may be uploaded */}</p>
      </div>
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
        disabled={loadingAlert}
        // ARIA ATTRIBUTES:
        aria-label={loadingAlert ? 'Saving...' : 'ADD ALERT'}
        role='button'
        aria-disabled={loadingAlert}
        >
        {loadingAlert ? 'Saving...' : 'ADD ALERT'}
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        onClick={clearForm}
        type='button'
        disabled={loadingAlert}
        // ARIA ATTRIBUTES:
        aria-label='Clear form button'
        aria-disabled={loadingAlert}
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
