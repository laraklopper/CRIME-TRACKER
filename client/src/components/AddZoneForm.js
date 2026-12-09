import React from 'react'
import '../css/componentCSS/AddZoneForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import {Asterisk, LocateFixed} from 'lucide-react'
export default function AddZoneForm(
    {
        currentUser,
        newZoneData,
        setNewZoneData,
        addZone
    }
) {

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
    <form id='addZoneForm'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>ADD ZONE</h3>
        </div>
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
                // onChange={}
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
              <Stack gap={3} id='addZoneStack2'>
              {/* ZONE TYPE */}
      <div className="p-2" id='addZoneTypeBlock'>
        <label className='addZoneLabel'>ZONE TYPE:</label>
        <div className='formInputDiv'>
          <select
          className='input'
          name='zoneType'
          value={newZoneData.zoneDetails}
          >
            <option value={''}>SELECT</option>
          </select>
        </div>
      </div>
      <div className="p-2">
        <label className='addZoneLabel' htmlFor='zonePublicStatusBox'>IS PUBLIC:</label>
        <input
          type='checkBox'
          id='zonePublicStatusBox'
          name='zoneDetails.isPublic'
          checked={newZoneData.zoneDetails.isPublic}
        />
      </div>
    </Stack>
    {/* STACK 3 */}
<Stack gap={3} id='addZoneStack3'>
      <div className="p-2" id='zoneDescriptionBlock'>
        <label className='addZoneLabel' htmlFor='zoneDescriptionInput'>DESCRIPTION:</label>
        <textarea
          className='inputText'
          id='zoneDescriptionInput'
          placeholder='e.g. Farm'
          name='zoneDetails.description'
          value={newZoneData.zoneDetails.description}
          // onChange={}
          // ARIA ATTRIBUTES
        />
      </div>
      <div className="p-2"/>
    </Stack>
            </fieldset>
            {/* GROUP 3 */}
            <fieldset id='addZoneGroup3'>
              <legend>ZONE LOCATION</legend>
              {/* STACK 4 */}
              <Stack direction="horizontal" gap={3} id='addZoneStack4'>
      <div className="p-2" id='zoneLocationBlock'>
      <label className='addZoneLabel'>LOCATION:</label>
      <div className='formInputDiv'>
        <input
        className='input'
        // id=''
        required
          // name=''
          // value={}
          // onChange={}
        />
        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
      </div>
      </div>
      <div className="p-2"></div>
      <div className="p-2 ms-auto">
        <Button
        variant='secondary'
        type='button'
        // onClick={}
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
            // onChange={}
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
      <div className="p-2">
        <label className='addZoneLabel'>ZONE MANAGER:</label>
        <div className='formInputDiv'>
        <select 
        className='input'
        name='zoneManager'
        value={newZoneData.zoneManager}
        >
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
        <div>
            
        </div>
    </form>
  )
}
