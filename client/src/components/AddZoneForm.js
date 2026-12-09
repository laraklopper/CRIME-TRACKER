import React, { useState } from 'react'
import '../css/componentCSS/AddZoneForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import {Asterisk, LocateFixed, MapPinPlus, RotateCcw} from 'lucide-react'
import { ZONE_TYPES } from '../util/alertUtil';
export default function AddZoneForm(
    {
        currentUser,
        newZoneData,
        setNewZoneData,
        addZone,
        submitting
    }
) {
const [locating, setLocating] = useState(false)// true while the browser looks up the location
    const [locationMsg, setLocationMsg] = useState('')// Status message for the location lookup

    
    // Function to fill in the latitude and longitude from the browser's location
    const fillMyLocation = () => {
        if (!navigator.geolocation) {
            setLocationMsg('Location is not supported by this browser. Enter the coordinates manually.')
            return
        }
        setLocating(true)
        setLocationMsg('Finding your location...')
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setNewZoneData((prev) => ({
                    ...prev,
                    latitude: position.coords.latitude.toFixed(6),
                    longitude: position.coords.longitude.toFixed(6)
                }))
                setLocationMsg('Location added.')
                setLocating(false)
            },
            (error) => {
                console.error('[ERROR: ReportForm.js, fillMyLocation]', error.message)
                setLocationMsg(error.code === error.PERMISSION_DENIED
                    ? 'Location permission denied. Enter the coordinates manually.'
                    : 'Unable to find your location. Enter the coordinates manually.')
                setLocating(false)
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        )
    }

  const handleSubmit = (event) => {
    event.preventDefault()
    addZone()
  }
      //Function to handle input change
    const handleInputChange = (event) => {
        // Extract the properties from the event.target
        const { name, value, type, checked } = event.target
        // Determine the new value based on the input type
        // If the input type is 'checkbox', use `checked`, otherwise use `value`
        const fieldValue = type === 'checkbox' ? checked : value

        // Handle nested fields like 'fullName.firstName'
        if (name.includes('.')) {
            const [parent, child] = name.split('.')
            setNewZoneData((prev) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: fieldValue,
                },
            }))
        } else {
            // Handle non nested fields 
            setNewZoneData((prev) => ({
                ...prev,
                [name]: fieldValue,
            }))
        }
    }
    //========JSX RENDERING============
  return (
    <form id='addZoneForm' onSubmit={handleSubmit} aria-busy={submitting} aria-labelledby='formHeading'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>ADD ZONE</h3>
        </div>
        {/* ====FORM INPUT========= */}
        <div id='newZoneInput'>
        {/* GROUP 1: NAME + ADDED BY */}
            <fieldset id='addZoneGroup1'>
            {/* STACK 1: */}
                   <Stack direction="horizontal" gap={3} id='addZoneStack1'>
                   {/* ZONE NAME */}
      <div className="p-2" id='addZoneNameBlock'>
            <label className='addZoneLabel' htmlFor='zoneNameInput'>ZONE NAME:</label>
            <div className='formInputDiv'>
            <input
                type='text'
                className='input'
                id='zoneNameInput'
                placeholder='ZONE NAME'
                required
                name='zoneName'
                value={newZoneData.zoneName}
                onChange={handleInputChange}
                // ARIA ATTRIBUTES:
                // aria-label=''
                aria-required='true'
            />
            <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2" id='zoneAddedByBlock' hidden>
            <label className='addZoneLabel' htmlFor='zoneAddedByInput'>ADDED BY:</label>
          <div className='formInputDiv'>  
          <input 
            className='input'
            id='zoneAddedByInput'
            readOnly
            required
            value={currentUser.username}
            // ARIA ATTRIBUTES:
            // aria-label=''
            aria-readonly='true'
            aria-required='true'
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
    </Stack>
            </fieldset>
            {/* GROUP 2: Zone Type + Zone Description + Public Status */}
            <fieldset id='addZoneGroup2'>
            <legend>ZONE DETAILS</legend>
            {/* STACK 2 */}
              <Stack gap={3} direction="horizontal" id='addZoneStack2'>
              {/* ZONE TYPE */}
      <div className="p-2" id='addZoneTypeBlock'>
        <label className='addZoneLabel'>ZONE TYPE:</label>
        <div className='formInputDiv'>
          <select
          className='input'
          name='zoneDetails.zoneType'
          required
          value={newZoneData.zoneDetails.zoneType}
          onChange={handleInputChange}
          // ARIA ATTRIBUTES:
          aria-required='true'
          >
            <option value={''}>SELECT</option>
            {ZONE_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='zoneDescriptionBlock'>
        <label className='addZoneLabel' htmlFor='zoneDescriptionInput'>DESCRIPTION:</label>
        <textarea
          className='inputText'
          id='zoneDescriptionInput'
          placeholder='e.g. Farm'
          name='zoneDetails.description'
          value={newZoneData.zoneDetails.description}
          onChange={handleInputChange}
          // ARIA ATTRIBUTES:
        />
      </div>
      <div className="p-2 ms-auto"></div>
    </Stack>
    {/* STACK 3 */}
        <Stack direction="horizontal" gap={3} id='addZoneStack3'>
       <div className="p-2" id='checkBoxZoneBlock'>
        <label className='addZoneLabel' htmlFor='zonePublicStatusBox'>IS PUBLIC:</label>
        <input
          type='checkBox'
          id='zonePublicStatusBox'
          name='zoneDetails.isPublic'
          checked={newZoneData.zoneDetails.isPublic}
          onChange={handleInputChange}
          // aria-checked={}
          aria-required='false'
        />
      </div>
      <div className="p-2 ms-auto"/>
      <div className="p-2"/>
    </Stack>
            </fieldset>
            {/* GROUP 3 : LOCATION (coordinates) + City*/}
            <fieldset id='addZoneGroup3'>
              <legend>ZONE LOCATION</legend>
              {/* STACK 4 */}
              <Stack direction="horizontal" gap={3} id='addZoneStack4'>
      <div className="p-2" id='zoneLatitudeBlock'>
      <label className='addZoneLabel'>LATITUDE:</label>
      <div className='formInputDiv'>
        <input
        className='input'
        id='zoneLocationInput'
        required
          name=''
          // value={}
          onChange={handleInputChange}
        />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
      </div>
      </div>
      <div className="p-2" id='zoneLongitudeBlock'>
        <label className='addZoneLabel'>LONGITUDE:</label>
        <div className='formInputDiv'>
        <input
        className='input'
        id='zoneLocationInput'
        required
          name=''
          // value={}
          onChange={handleInputChange}
        />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
      </div>
      </div>
      <div className="p-2 ms-auto" id='findLocateBtnBlock'>
        <Button
        variant='secondary'
        type='button'
        onClick={fillMyLocation}
        id='useLocationBtn'
        // ARIA ATTRIBUTES:
        >
          <LocateFixed/> USE MY LOCATION
        </Button>
      </div>
    </Stack>
    {/* STACK 5 */}
<Stack direction="horizontal" gap={3} id='addZoneStack5'>
      <div className="p-2" id='zoneCityInputBlock'>
        <label className='addZoneLabel' htmlFor='zoneCityInput'>CITY/TOWN:</label>
        <div className='formInputDiv'>
          <input
            className='input'
            id='zoneCityInput'
            required
            placeholder='CITY/TOWN'
            name='locationDetails.city'
            value={newZoneData.locationDetails.city}
            onChange={handleInputChange}
            // ARIA ATTRIBUTES:
            aria-required='true'
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="p-2">
        <p className='inputMsg'>CITY OR TOWN IS REQUIRED FOR ZONE MANAGER SELECTION</p>
      </div>
    </Stack>
            </fieldset>
            {/* GROUP 4 */}
            <fieldset id='addZoneGroup4'>
              <legend>ZONE MANAGER AND STATUS</legend>
              {/* STACK 6 */}
               <Stack direction="horizontal" gap={3} id='addZoneStack6'>
      <div className="p-2" id='zoneManagerInputBlock'>
        <label className='addZoneLabel'>ZONE MANAGER:</label>
        <div className='formInputDiv'>
        <select 
        className='input'
        name='zoneManager'
        value={newZoneData.zoneManager}
        onChange={handleInputChange}
        // disabled //Disable if no city/town input is shown
        >
        {/* MAP ALL USERS WHO LIVE IN THE CITY/TOWN */}
          <option value={''}>SELECT</option>
        </select>
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="p-2"/>
    </Stack>
    {/* STACK 7 */}
     <Stack direction="horizontal" gap={3} id='addZoneStack7'>
      <div className="p-2">
        <label className='addZoneLabel'>IS ACTIVE:</label>
        <input
          type='checkbox'
          name='isActive'
          checked={newZoneData.isActive}
          // onChange={}
          // ARIA ATTRIBUTES:
          // aria-label=''
          // aria-checked='true'
          aria-required='false'
        />
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
            </fieldset>
        </div>
        {/* =====END OF INPUT========= */}
        <div id='addZoneGroup5'>
            <Stack direction="horizontal" gap={3} id='addZoneStack8'>
                          <div className="p-2" id='requiredInfo'>
                        <p className='infoMsg' aria-live='polite' aria-hidden='true'>
                            <small><Asterisk color='#C22419' fontWeight={700} size={16} aria-hidden='true' focusable='false' />
                                Indicates required information
                            </small>
                        </p>
                    </div>

      <div className="p-2 ms-auto">
        <Button
        variant='light'
        id='addZoneBtn'
        type='submit'
        disabled={submitting}
        // ARIA ATTRIBUTES:
        role='button'
        aria-label={submitting ? 'Saving': 'Add Zone'}
        aria-disabled={submitting}
        >
          {submitting ? (<>
            Saving...
          </>): (<>
            <MapPinPlus aria-hidden='true' focusable='false'/> ADD ZONE
          </>)}
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='clearFormBtn'
        type='button'
        // onClick={}
        // disabled={}
        // ARIA ATTRIBUTES:
        >
        <RotateCcw/> CLEAR FORM
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
