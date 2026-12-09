import React, { useEffect, useState } from 'react'
import '../css/componentCSS/AddZoneForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import {Asterisk, MapPinPlus, RotateCcw} from 'lucide-react'
import { ZONE_TYPES } from '../util/alertUtil';

const MIN_CITY_LENGTH = 2;// Must match city minlength in server/models/zoneSchema.js
const CITY_SEARCH_DELAY_MS = 400;// Wait for the user to stop typing before fetching zone managers

export default function AddZoneForm(
    {
        currentUser,
        newZoneData,
        setNewZoneData,
        addZone,
        clearForm,
        submitting
    }
) {
const [showCityMsg, setShowCityMsg] = useState(false)
const [managerOptions, setManagerOptions] = useState([])// Users living in the city/town
const [loadingManagers, setLoadingManagers] = useState(false)

const city = newZoneData.zoneDetails.city.trim()
const cityEntered = city.length >= MIN_CITY_LENGTH

  /*GET /zones/managerOptions?city=<city>
  Fetch the users who live in the city/town once the user stops typing.
  The AbortController cancels the previous request if the city changes again*/
  useEffect(() => {
    if (!cityEntered) {
      setManagerOptions([])
      return
    }
    const token = localStorage.getItem('token')
    if (!token) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoadingManagers(true)
      try {
        const response = await fetch(`http://localhost:3001/zones/managerOptions?city=${encodeURIComponent(city)}`, {
          method: 'GET',
          mode: 'cors',
          headers: { 'Authorization': `Bearer ${token}` },
          signal: controller.signal,
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data?.message || 'Error fetching zone managers')
        setManagerOptions(Array.isArray(data.users) ? data.users : [])
      } catch (error) {
        if (error.name === 'AbortError') return
        console.error('[ERROR: AddZoneForm.js, managerOptions]', error.message)
        setManagerOptions([])
      } finally {
        if (!controller.signal.aborted) setLoadingManagers(false)
      }
    }, CITY_SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [city, cityEntered])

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
                // The zone manager must live in the city/town, so clear it when the city changes
                ...(name === 'zoneDetails.city' && { zoneManager: '' }),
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
                maxLength={100}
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
            value={currentUser?.username || ''}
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
        <label className='addZoneLabel' htmlFor='zoneTypeInput'>ZONE TYPE:</label>
        <div className='formInputDiv'>
          <select
          className='input'
          id='zoneTypeInput'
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
          maxLength={300}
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
          type='checkbox'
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
    <Stack direction="horizontal" gap={3} id='addZoneStack4'>
      <div className="p-2" id='zoneCityInputBlock'>
        <label className='addZoneLabel' htmlFor='zoneCityInput'>CITY/TOWN:</label>
        <div className='formInputDiv'>
          <input
            className='input'
            id='zoneCityInput'
            required
            placeholder='CITY/TOWN'
            name='zoneDetails.city'
            minLength={MIN_CITY_LENGTH}
            maxLength={50}
            value={newZoneData.zoneDetails.city}
            onChange={handleInputChange}
            onFocus={() => setShowCityMsg(true)}
            onBlur={() => setShowCityMsg(false)}
            // ARIA ATTRIBUTES:
            aria-required='true'
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2 ms-auto"/>
      {showCityMsg&& (
 <div className="p-2">
        <p className='inputMsg'>CITY OR TOWN IS REQUIRED FOR ZONE MANAGER SELECTION</p>
      </div>
      )}
     
    </Stack>
            </fieldset>
            {/* GROUP 3 : ZONE MANAGER + ZONE STATUS*/}
            <fieldset id='addZoneGroup3'>
              <legend>ZONE MANAGER AND STATUS</legend>
              {/* STACK 6 */}
               <Stack direction="horizontal" gap={3} id='addZoneStack5'>
      <div className="p-2" id='zoneManagerInputBlock'>
        <label className='addZoneLabel' htmlFor='zoneManagerInput'>ZONE MANAGER:</label>
        <div className='formInputDiv'>
        <select
        className='input'
        id='zoneManagerInput'
        name='zoneManager'
        value={newZoneData.zoneManager}
        onChange={handleInputChange}
        disabled={!cityEntered || loadingManagers || managerOptions.length === 0}//Disable until users in the city/town are found
        // ARIA ATTRIBUTES:
        aria-describedby='zoneManagerMsg'
        >
        {/* MAP ALL USERS WHO LIVE IN THE CITY/TOWN */}
          <option value={''}>{loadingManagers ? 'LOADING...' : 'SELECT'}</option>
          {managerOptions.map((user) => (
            <option key={user._id} value={user._id}>{user.username}</option>
          ))}
        </select>
        </div>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="p-2" id='zoneManagerMsg' aria-live='polite'>
        {!cityEntered ? (
          <p className='inputMsg'>CITY OR TOWN IS REQUIRED FOR ZONE MANAGER SELECTION</p>
        ) : !loadingManagers && managerOptions.length === 0 ? (
          <p className='inputMsg'>NO USERS FOUND IN {city.toUpperCase()}</p>
        ) : null}
      </div>
    </Stack>
    {/* STACK 6 */}
     <Stack direction="horizontal" gap={3} id='addZoneStack6'>
      <div className="p-2">
        <label className='addZoneLabel' htmlFor='zoneActiveStatusBox'>IS ACTIVE:</label>
        <input
          type='checkbox'
          id='zoneActiveStatusBox'
          name='isActive'
          checked={newZoneData.isActive}
          onChange={handleInputChange}
          // ARIA ATTRIBUTES:
          aria-required='false'
        />
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
            </fieldset>
        </div>
        {/* =====END OF INPUT========= */}
        <div id='addZoneGroup4'>
        {/* STACK 7 */}
            <Stack direction="horizontal" gap={3} id='addZoneStack7'>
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
        onClick={clearForm}
        disabled={submitting}
        // ARIA ATTRIBUTES:
        aria-disabled={submitting}
        >
        <RotateCcw aria-hidden='true' focusable='false'/> CLEAR FORM
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
