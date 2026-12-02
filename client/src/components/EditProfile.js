import React from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/EditProfile.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { MapPinHouse, RotateCcw } from 'lucide-react';
import { PROVINCES, residentStatus } from '../util/formUtil';

/*Edit profile form.
Text fields start blank and show the current value as the placeholder.
Only the fields the user fills in (and consent choices they change) are sent to PATCH /users/editProfile*/
export default function EditProfile(
  {currentUser,
    profileLoading,
    editProfile,
    editProfileData,
    setEditProfileData,
    resetEditProfile
  }
) {

  const handleInputChange = (event) => {
    const { name, type, checked } = event.target;// Get the input name from the changed field
    const value = type === 'checkbox' ? checked : event.target.value;// Checkboxes store true/false
    if (name.includes('.')) {// Check if the input name represents a nested object field
      const [parent, field] = name.split('.');// Split the field name into parent and child keys
      setEditProfileData((prev) => ({// Update nested state without removing existing nested values
        ...prev,
        [parent]: {
          ...prev[parent],
          [field]: value// Update only the specific nested field
        }
      }))
    } else {
      setEditProfileData((prev) => ({ ...prev, [name]: value }))// Update normal top-level fields
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()// Stop the browser's default form submit (page reload)
    if (profileLoading) return;
    const confirmChange = window.confirm('Are you sure you want to update your profile?')
    if (!confirmChange) return;
    editProfile()
  }

  // Clear button: ask the user first
  const clearForm = () => {
    const confirmClear = window.confirm('Are you sure you want to clear the form? All entered changes will be lost.')
    if (!confirmClear) return;
    resetEditProfile()
  }

  const formTitleId = 'editProfileFormTitle';
  return (
    <form id='editProfileForm' onSubmit={handleSubmit} aria-busy={profileLoading} aria-labelledby={formTitleId} noValidate>
      <div id='formHeadingBlock'>
        <p className='visually-hidden' id={formTitleId}>Edit profile form</p>
        <h3 id='formHeading'>EDIT PROFILE</h3>
      </div>
      <div id='editProfileInput'>
      {/* GROUP 1 */}
        <fieldset id='editProfileGroup1' disabled={profileLoading}>
        <legend>EDIT USERNAME AND FULL NAME</legend>
        {/* STACK 1:  */}
          <Stack gap={3} id='editProfileStack1'>
      <div className="p-2" id='editUsernameBlock'>
        <label className='editUserLabel' htmlFor='editUsername'>EDIT USERNAME</label>
        <input
          className='input'
          id='editUsername'
          placeholder={currentUser?.username || 'USERNAME'}
          name='username'
          autoComplete='username'
          value={editProfileData.username}
          onChange={handleInputChange}
          maxLength={30}
        />
      </div>
      <div className="p-2" id='editFullNameBlock'>
        <label className='editUserLabel'>EDIT FULL NAME:</label>
        <div className='inputDiv'>
        <label className='editUserLabel' htmlFor='editFirstName' hidden>FIRST NAME:</label>
          <input
            className='input'
            id='editFirstName'
            placeholder={currentUser?.fullName?.firstName || 'FIRST NAME'}
            name='fullName.firstName'
            autoComplete='given-name'
            value={editProfileData.fullName.firstName}
            onChange={handleInputChange}
            maxLength={50}
            aria-label='Edit first name'
          />
        </div>
        <div className='inputDiv'>
        <label className='editUserLabel' htmlFor='editLastName' hidden>LAST NAME:</label>
          <input
            className='input'
            id='editLastName'
            placeholder={currentUser?.fullName?.lastName || 'LAST NAME'}
            name='fullName.lastName'
            autoComplete='family-name'
            value={editProfileData.fullName.lastName}
            onChange={handleInputChange}
            maxLength={50}
            aria-label='Edit last name'
          />
        </div>
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 2 */}
        <fieldset id='editProfileGroup2' disabled={profileLoading}>
          <legend>EDIT CONTACT DETAILS</legend>
          {/* STACK 2 */}
          <Stack gap={3} id='editProfileStack2'>
      <div className="p-2" id='editContactBlock1'>
        <label className='editUserLabel' htmlFor='editEmailInput'>EDIT EMAIL:</label>
        <input
          className='input'
          id='editEmailInput'
          type='email'
          placeholder={currentUser?.contactDetails?.email || 'EMAIL'}
          name='contactDetails.email'
          autoComplete='email'
          value={editProfileData.contactDetails.email}
          onChange={handleInputChange}
        />
      </div>
      <div className="p-2" id='editContactBlock2'>
        <label className='editUserLabel' htmlFor='editContactNumberInput'>EDIT CONTACT NUMBER:</label>
        <input
          className='input'
          id='editContactNumberInput'
          type='tel'
          placeholder={currentUser?.contactDetails?.contactNumber || 'CONTACT NUMBER'}
          name='contactDetails.contactNumber'
          autoComplete='tel'
          value={editProfileData.contactDetails.contactNumber}
          onChange={handleInputChange}
        />
      </div>
    </Stack>
        </fieldset>
        {/* GROUP 3 */}
        <fieldset id='editProfileGroup3' disabled={profileLoading}>
          <legend><MapPinHouse aria-hidden='true' focusable='false'/>EDIT USER ADDRESS</legend>
          {/* STACK 3 */}
              <Stack gap={3} id='editProfileStack3'>
      <div className="p-2" id='editAddBlock1'>
        <label className='editUserLabel' htmlFor='editStreetAddress'>EDIT STREET ADDRESS:</label>
        <textarea
          className='inputText'
          id='editStreetAddress'
          placeholder={currentUser?.address?.streetAddress || 'STREET ADDRESS'}
          name='address.streetAddress'
          value={editProfileData.address.streetAddress}
          onChange={handleInputChange}
          maxLength={100}
          rows={3}
        />
      </div>
      <div className="p-2" id='editAddBlock2'>
        <label className='editUserLabel' htmlFor='editCity'>EDIT CITY/TOWN:</label>
        <input
          className='input'
          id='editCity'
          placeholder={currentUser?.address?.city || 'CITY/TOWN'}
          name='address.city'
          value={editProfileData.address.city}
          onChange={handleInputChange}
          maxLength={50}
        />
      </div>
      <div className="p-2" id='editAddBlock3'>
        <label className='editUserLabel' htmlFor='editResidentialStatus'>EDIT RESIDENTIAL STATUS:</label>
        <select
          className='input'
          id='editResidentialStatus'
          name='residentialStatus'
          value={editProfileData.residentialStatus}
          onChange={handleInputChange}
        >
          <option value=''>{currentUser?.residentialStatus ? `CURRENT: ${currentUser.residentialStatus}` : 'SELECT'}</option>
          {residentStatus.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>
    </Stack>
    {/* STACK 4 */}
    <Stack gap={3} id='editProfileStack4'>
      <div className="p-2" id='editAddBlock4'>
        <label className='editUserLabel' htmlFor='editLine2'>EDIT LINE 2:</label>
        <textarea
          className='inputText'
          id='editLine2'
          placeholder={currentUser?.address?.line2 || 'OPTIONAL ADDRESS DETAILS'}
          name='address.line2'
          value={editProfileData.address.line2}
          onChange={handleInputChange}
          maxLength={100}
          rows={3}
        />
      </div>
      <div className="p-2" id='editAddBlock5'>
        <label className='editUserLabel' htmlFor='editProvince'>EDIT PROVINCE:</label>
        <select
          className='input'
          id='editProvince'
          name='address.province'
          value={editProfileData.address.province}
          onChange={handleInputChange}
        >
          <option value=''>{currentUser?.address?.province ? `CURRENT: ${currentUser.address.province}` : 'SELECT'}</option>
          {PROVINCES.map((prov) => (
            <option key={prov} value={prov}>{prov}</option>
          ))}
        </select>
      </div>
      <div className="p-2"/>
    </Stack>

        </fieldset>
        {/* GROUP 4 */}
        <fieldset id='editProfileGroup4' disabled={profileLoading}>
          <legend>Edit data consent</legend>
         {/* STACK 5 */}
           <Stack gap={3} direction="horizontal" id='editProfileStack'>
      <div className="p-2">
       <p className='editUserLabel' id='editConsentHeading'><u>I CONSENT TO ALL USERS KNOWING :</u></p>
      </div>
      <div className="p-2" role='group' aria-labelledby='editConsentHeading'>
         <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel' htmlFor='editConsentFullName'>FULL NAME:</label>
          <input
            type='checkbox'
            id='editConsentFullName'
            name='consentToShare.fullName'
            checked={editProfileData.consentToShare.fullName}
            onChange={handleInputChange}
          />
        </div>
        <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel' htmlFor='editConsentContact'>CONTACT DETAILS:</label>
          <input
            type='checkbox'
            id='editConsentContact'
            name='consentToShare.contactDetails'
            checked={editProfileData.consentToShare.contactDetails}
            onChange={handleInputChange}
          />
        </div>
        <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel' htmlFor='editConsentAddress'>ADDRESS:</label>
          <input
            type='checkbox'
            id='editConsentAddress'
            name='consentToShare.address'
            checked={editProfileData.consentToShare.address}
            onChange={handleInputChange}
          />
        </div>
        <div className='editProfileCheckBoxDiv'>
          <label className='editUserLabel' htmlFor='editConsentResStatus'>RESIDENTIAL STATUS:</label>
          <input
            type='checkbox'
            id='editConsentResStatus'
            name='consentToShare.residentialStatus'
            checked={editProfileData.consentToShare.residentialStatus}
            onChange={handleInputChange}
          />
        </div>
      </div>
      <div className="p-2"></div>
    </Stack>
        </fieldset>
      </div>
      <div id='editProfileGroup5'>
         <Stack direction="horizontal" gap={3} id='editProfileStack6'>
      <div className="p-2">
        <h6 className='msgText'>Leave a field blank to keep your current details.</h6>
      </div>
      <div className="p-2 ms-auto">
        <Button
          variant='warning'
          id='editProfileBtn'
          type='submit'
          disabled={profileLoading}
          // ARIA ATTRIBUTES
          aria-disabled={profileLoading}
        >
          {profileLoading ? 'Saving…' : 'EDIT USER'}
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
          variant='danger'
          id='clearFormBtn'
          onClick={clearForm}
          type='button'
          disabled={profileLoading}
          // ARIA ATTRIBUTES
          aria-label='Clear edit profile form'
          aria-disabled={profileLoading}
        >
          <RotateCcw aria-hidden='true' focusable='false'/>CLEAR FORM
        </Button>
      </div>
    </Stack>
      </div>
    </form>
  )
}
