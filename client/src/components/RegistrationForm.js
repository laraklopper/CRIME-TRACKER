import React, { useState } from 'react'
import '../css/componentCSS/RegistrationForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, Eye, EyeOff, MapPinHouse, RotateCcw } from 'lucide-react';
import { PROVINCES, residentStatus, initialUserData } from '../util/formUtil';

// Red asterisk used to mark required fields
const Required = () => (
  <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
)

export default function RegistrationForm({
  newUserData, setNewUserData, addUser, loading
}) {
  const [showPswd, setShowPswd] = useState(false)

  const handleInputChange = (event) => {
    const { name, type, checked } = event.target;// Get the input name from the changed field
    const value = type === 'checkbox' ? checked : event.target.value;// Checkboxes store true/false
    if (name.includes('.')) {// Check if the input name represents a nested object field
      const [parent, field] = name.split('.');// Split the field name into parent and child keys
      setNewUserData((prevState) => ({// Update nested state without removing existing nested values
        ...prevState,
        [parent]: {// Update the parent object, such as fullName or address
          ...prevState[parent],
          [field]: value// Update only the specific nested field
        }
      }))
    } else {
      // Update normal top-level fields
      setNewUserData((prev) => ({  // Example: username, dateOfBirth, password
        ...prev,
        [name]: value
      }))
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault()
    addUser()
  }

  //Function to clear form
  const clearForm = () => {
    const confirmClear = window.confirm('Are you sure you want to clear the form? All entered data will be lost.');
    if (!confirmClear) return;
    setNewUserData(initialUserData());
    setShowPswd(false);
  }

  return (
    <form id='registrationForm' aria-busy={loading} onSubmit={handleSubmit}>
      <div id='formHeadingBlock'>
        <h3 id='formHeading'>REGISTER</h3>
      </div>
      <div id='registrationInput'>
        {/* GROUP 1: username fullName date of birth */}
        <fieldset id='regisGroup1'>
          {/* STACK 1 */}
          <Stack gap={3} id='regisStack1'>
            <div className="p-2" id='regisUsernameBlock'>
              <label className='regisLabel' htmlFor='regisUsername'>USERNAME:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisUsername'
                  required
                  minLength={3}
                  maxLength={30}
                  pattern='[a-zA-Z0-9_]+'
                  title='Letters, numbers and underscores only'
                  autoComplete='username'
                  placeholder='USERNAME'
                  name='username'
                  value={newUserData.username}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
            <div className="p-2" id='regisFullNameBlock'>
              <label className='regisLabel' htmlFor='regisFirstName'>FULL NAME:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisFirstName'
                  required
                  minLength={2}
                  maxLength={50}
                  placeholder='FIRST NAME'
                  aria-label='First name'
                  autoComplete='given-name'
                  name='fullName.firstName'
                  value={newUserData.fullName.firstName}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisLastName'
                  required
                  minLength={3}
                  maxLength={50}
                  autoComplete='family-name'
                  placeholder='LAST NAME'
                  aria-label='Last name'
                  name='fullName.lastName'
                  value={newUserData.fullName.lastName}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
          </Stack>
          {/* STACK 2 */}
          <Stack direction="horizontal" gap={3}>
            <div className="p-2" id='regisDateOfBirthBlock'>
              <label className='regisLabel' htmlFor='regisDateOfBirth'>DATE OF BIRTH:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisDateOfBirth'
                  type='date'
                  required
                  autoComplete='bday'
                  max={new Date().toISOString().split('T')[0]}
                  name='dateOfBirth'
                  value={newUserData.dateOfBirth}
                  onChange={handleInputChange}
                />
                <Required />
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
              <label className='regisLabel' htmlFor='regisEmail'>EMAIL:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisEmail'
                  required
                  type='email'
                  autoComplete='email'
                  placeholder='EMAIL'
                  name='contactDetails.email'
                  value={newUserData.contactDetails.email}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
            <div className="p-2" id='regisPhoneBlock'>
              <label className='regisLabel' htmlFor='regisContactNumber'>CONTACT NUMBER:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  required
                  type='tel'
                  id='regisContactNumber'
                  autoComplete='tel'
                  placeholder='0821234567'
                  pattern='(\+27|0)[6-8][0-9]{8}'
                  title='South African mobile number, e.g. 0821234567 or +27821234567'
                  name='contactDetails.contactNumber'
                  value={newUserData.contactDetails.contactNumber}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
          </Stack>
        </fieldset>

        {/* GROUP 3: ADDRESS + RESIDENTIAL STATUS */}
        <fieldset id='regisGroup3'>
          <legend><MapPinHouse aria-hidden='true' focusable='false' /> ADDRESS</legend>
          {/* STACK 4 */}
          <Stack gap={3} id='regisStack4'>
            <div className="p-2" id='regisAddBlock1'>
              <label className='regisLabel' htmlFor='regisStreet'>STREET:</label>
              <div className='textInputDiv'>
                <textarea
                  className='inputText'
                  id='regisStreet'
                  rows={3}
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete='address-line1'
                  name='address.streetAddress'
                  value={newUserData.address.streetAddress}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
            <div className="p-2" id='regisAddBlock2'>
              <label className='regisLabel' htmlFor='regisCity'>CITY/TOWN:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  id='regisCity'
                  placeholder='CITY/TOWN'
                  required
                  minLength={2}
                  maxLength={50}
                  autoComplete='address-level2'
                  name='address.city'
                  value={newUserData.address.city}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
            </div>
            <div className="p-2" id='regisAddBlock3'>
              <label className='regisLabel' htmlFor='regisResidentialStatus'>RESIDENTIAL STATUS:</label>
              <select
                className='input'
                id='regisResidentialStatus'
                required
                name='residentialStatus'
                value={newUserData.residentialStatus}
                onChange={handleInputChange}
              >
                <option value=''>SELECT</option>
                {residentStatus.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <Required />
            </div>
          </Stack>
          {/* STACK 5 */}
          <Stack gap={3} id='regisStack5'>
            <div className="p-2" id='regisAddBlock4'>
              <label className='regisLabel' htmlFor='regisLine2'>LINE 2:</label>
              <textarea
                className='inputText'
                id='regisLine2'
                rows={3}
                maxLength={100}
                placeholder='COMPLEX / BUILDING / UNIT (OPTIONAL)'
                autoComplete='address-line2'
                name='address.line2'
                value={newUserData.address.line2}
                onChange={handleInputChange}
              />
            </div>
            <div className="p-2" id='regisAddBlock5'>
              <label className='regisLabel' htmlFor='regisProvince'>PROVINCE:</label>
              <div className='formInputDiv'>
                <select
                  className='input'
                  id='regisProvince'
                  required
                  name='address.province'
                  value={newUserData.address.province}
                  onChange={handleInputChange}
                >
                  <option value=''>SELECT</option>
                  {PROVINCES.map((province) => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
                <Required />
              </div>
            </div>
            <div className="p-2"></div>
          </Stack>
        </fieldset>

        {/* GROUP 4: password */}
        <fieldset id='regisGroup4'>
          {/* STACK 6 */}
          <Stack direction="horizontal" gap={3} id='regisStack6'>
            <div className="p-2" id='regisPswdBlock'>
              <label className='regisLabel' htmlFor='regisPassword'>PASSWORD:</label>
              <div className='formInputDiv'>
                <input
                  className='input'
                  type={showPswd ? 'text' : 'password'}
                  id='regisPassword'
                  required
                  minLength={8}
                  autoComplete='new-password'
                  placeholder='PASSWORD'
                  name='password'
                  value={newUserData.password}
                  onChange={handleInputChange}
                />
                <Required />
              </div>
              <Button
                variant='warning'
                id='showRegisPswdBtn'
                type='button'
                aria-label={showPswd ? 'Hide password' : 'Show password'}
                aria-pressed={showPswd}
                onClick={() => setShowPswd((prev) => !prev)}
              >
                {showPswd ? <EyeOff aria-hidden='true' /> : <Eye aria-hidden='true' />}
              </Button>
            </div>
            <div className="p-2 ms-auto"></div>
            <div className="p-2">
              <p className='inputMsg'>PASSWORD MUST BE AT LEAST 8 CHARACTERS LONG AND <br/>CONTAIN AT LEAST ONE SPECIAL CHARACTER.</p>
            </div>
          </Stack>
        </fieldset>

        {/* GROUP 5: consent checkboxes */}
        <fieldset id='regisGroup5'>
          <legend>DATA CONSENT</legend>
          {/* STACK 7 */}
          <Stack gap={3} id='regisStack7'>
            {/* Optional: what all users may see */}
            <div className="p-2" id='regisCheckBlock1'>
              <p className='regisLabel'><u>I CONSENT TO ALL USERS KNOWING (OPTIONAL):</u></p>
              <div className='regisCheckBoxDiv'>
                <input
                  type='checkbox'
                  id='regisShareFullName'
                  name='consentToShare.fullName'
                  checked={newUserData.consentToShare.fullName}
                  onChange={handleInputChange}
                />
                <label className='regisLabel' htmlFor='regisShareFullName'>FULL NAME</label>
              </div>
              <div className='regisCheckBoxDiv'>
                <input
                  type='checkbox'
                  id='regisShareContact'
                  name='consentToShare.contactDetails'
                  checked={newUserData.consentToShare.contactDetails}
                  onChange={handleInputChange}
                />
                <label className='regisLabel' htmlFor='regisShareContact'>CONTACT DETAILS</label>
              </div>
              <div className='regisCheckBoxDiv'>
                <input
                  type='checkbox'
                  id='regisShareAddress'
                  name='consentToShare.address'
                  checked={newUserData.consentToShare.address}
                  onChange={handleInputChange}
                />
                <label className='regisLabel' htmlFor='regisShareAddress'>ADDRESS</label>
              </div>
            </div>
            {/* Required: admin consent */}
            <div className="p-2" id='regisCheckBlock2'>
              <input
                type='checkbox'
                id='regisAdminConsent'
                required
                aria-required='true'
                name='adminDataConsent'
                checked={newUserData.adminDataConsent}
                onChange={handleInputChange}
              />
              <label className='regisLabel' htmlFor='regisAdminConsent'>
                I CONSENT TO ADMIN USERS KNOWING MY NAME, CONTACT DETAILS, ADDRESS AND RESIDENTIAL STATUS
              </label>
              <Required />
            </div>
          </Stack>
        </fieldset>
      </div>
      {/* END OF INPUT */}

      <div id='regisGroup6'>
        <Stack direction="horizontal" gap={3} id='regisStack8'>
          <div className="p-2">
            <p className='infoMsg'>
              <Required /> <small>Indicates required information</small>
            </p>
          </div>
          <div className="p-2 ms-auto">
            <Button
              variant='light'
              id='regisBtn'
              type='submit'
              disabled={loading}
            >
              {loading ? 'REGISTERING...' : 'REGISTER'}
            </Button>
          </div>
          <div className="vr" />
          <div className="p-2">
            <Button
              variant='danger'
              id='clearFormBtn'
              type='button'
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
