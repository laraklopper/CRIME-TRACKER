import React from 'react'
import '../css/componentCSS/UserProfile.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { dateDisplay } from '../util/dateUtil';
import { Trash } from 'lucide-react';

// Labels for the consentToShare fields on the user model
const CONSENT_LABELS = {
  fullName: 'FULL NAME',
  contactDetails: 'CONTACT DETAILS',
  address: 'ADDRESS',
  residentialStatus: 'RESIDENTIAL STATUS',
}

/* Displays the logged-in user's details.
clearAdmin and deleteProfile are optional: their buttons are disabled if not provided */
export default function UserProfile({
  currentUser,
  toggleEditProfile,
  toggleEditPassword,
  updateProfile,
  changePswd,
  clearAdmin,
  adminLoading = false,
  deleteProfile
}) {
  if (!currentUser) return null

  const {
    username,
    contactDetails = {},
    address = {},
    fullName = {},
    consentToShare = {},
    dateOfBirth,
    residentialStatus,
    admin,
    adminSince
  } = currentUser

  // Only list the details the user has agreed to share
  const consentGiven = Object.keys(CONSENT_LABELS).filter((key) => consentToShare[key])

  // Confirm before giving up admin status (it cannot be registered again)
  const handleClearAdmin = () => {
    if (!clearAdmin || adminLoading) return
    const confirmClear = window.confirm(
      'Remove your admin status? You will not be able to register as admin again'
    )
    if (confirmClear) clearAdmin()
  }

  // Confirm before deleting the profile
  const handleDeleteProfile = () => {
    if (!deleteProfile) return
    const confirmDelete = window.confirm(
      'Delete your profile? This cannot be undone'
    )
    if (confirmDelete) deleteProfile()
  }

  return (
    <div id='userProfile'>
      {/* HEADER */}
      <Row id='profileHeaderRow'>
        <Col id='profileHeaderCol'>
          <Stack direction="horizontal" gap={3} id='profileHeader' style={{borderBottom: 'solid 2px'}}>
            <div className="p-2" id='profileHeadBlock'>
              <h4 id='profileHeading'>@{username}</h4>
            </div>
            <div className="p-2 ms-auto">
              <Button
                variant='warning'
                type='button'
                onClick={toggleEditProfile}
                id='toggleEditProfileBtn'
                aria-expanded={updateProfile}
                aria-controls='editProfilePanal'
              >
                {updateProfile ? 'Hide Form' : 'Edit Profile'}
              </Button>
            </div>
            <div className="vr" style={{width: '2px'}}/>
            <div className="p-2">
              <Button
                variant='warning'
                type='button'
                onClick={toggleEditPassword}
                id='toggleEditPswdBtn'
                aria-expanded={changePswd}
                aria-controls='editPasswordPanal'
              >
                {changePswd ? 'Hide Form' : 'Edit Password'}
              </Button>
            </div>
          </Stack>
        </Col>
      </Row>

      {/* BODY */}
      <Row id='profileBodyRow'>
        <Col xs={6} id='profileBodyCol1'>
          <Stack gap={3}>
            {/* Username */}
            <div className="p-2">
              <span className='userDataSpan'>
                <p className='userDataLabel'>USERNAME:</p>
                <p className='userDataValue'>{username}</p>
              </span>
            </div>
            {/* Contact details */}
            <div className="p-2" id='userContactBlock'>
              <h6 className='nestedUserLabel'>CONTACT DETAILS:</h6>
              <div className='userDataGroup'>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>EMAIL:</p>
                  <p className='userDataValue'>{contactDetails.email || 'N/A'}</p>
                </span>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>CONTACT NUMBER:</p>
                  <p className='userDataValue'>{contactDetails.contactNumber || 'N/A'}</p>
                </span>
              </div>
            </div>
            {/* Address */}
            <div className="p-2" id='profileAddressBlock'>
              <h6 className='nestedUserLabel'>ADDRESS:</h6>
              <div className='userDataGroup'>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>STREET ADDRESS:</p>
                  <p className='userDataValue'>{address.streetAddress || 'N/A'}</p>
                </span>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>ADDRESS LINE 2:</p>
                  <p className='userDataValue'>{address.line2 || 'N/A'}</p>
                </span>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>CITY/TOWN:</p>
                  <p className='userDataValue'>{address.city || 'N/A'}</p>
                </span>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>PROVINCE:</p>
                  <p className='userDataValue'>{address.province || 'N/A'}</p>
                </span>
              </div>
            </div>
            {/* Consent to share with other users */}
            <div className="p-2" id='profileConsentBlock'>
              <h6 className='nestedUserLabel' id='consentHeading'>CONSENT GIVEN:</h6>
              <span className='dataListSpan'>
                <ul className='userConsentList' aria-labelledby='consentHeading'>
                  {consentGiven.length === 0 ? (
                    <li className='userDataListValue'><i>NONE</i></li>
                  ) : (
                    consentGiven.map((key) => (
                      <li key={key} className='userDataListValue'><i>{CONSENT_LABELS[key]}</i></li>
                    ))
                  )}
                </ul>
              </span>
            </div>
          </Stack>
        </Col>

        <Col xs={6} id='profileBodyCol2'>
          <Stack gap={3}>
            {/* Full name */}
            <div className="p-2" id='profileFullNameBlock'>
              <h6 className='nestedUserLabel'>FULL NAME:</h6>
              <div className='userDataGroup'>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>FIRST NAME:</p>
                  <p className='userDataValue'>{fullName.firstName || 'N/A'}</p>
                </span>
                <span className='nestedDataSpan'>
                  <p className='userDataLabel'>LAST NAME:</p>
                  <p className='userDataValue'>{fullName.lastName || 'N/A'}</p>
                </span>
              </div>
            </div>
            {/* Date of birth */}
            <div className="p-2">
              <span className='userDataSpan'>
                <p className='userDataLabel'>DATE OF BIRTH:</p>
                <p className='userDataValue'>{dateOfBirth ? dateDisplay(dateOfBirth) : 'N/A'}</p>
              </span>
            </div>
            {/* Residential status */}
            <div className="p-2">
              <span className='userDataSpan'>
                <p className='userDataLabel'>RESIDENTIAL STATUS:</p>
                <p className='userDataValue'>{residentialStatus || 'N/A'}</p>
              </span>
            </div>
            {/* Admin status */}
            <div className="p-2" id='profileAdminStatus'>
              <span className='userDataSpan'>
                <p className='userDataLabel'>IS ADMIN:</p>
                <p className='userDataValue'>{admin ? 'YES' : 'NO'}</p>
              </span>
              {admin && adminSince && (
                <span className='userDataSpan'>
                  <p className='userDataLabel'>ADMIN SINCE:</p>
                  <p className='userDataValue'>{dateDisplay(adminSince)}</p>
                </span>
              )}
              {/* Only admins can clear their admin status */}
              {admin && (
                <Button
                  variant='danger'
                  type='button'
                  id='clearAdminBtn'
                  onClick={handleClearAdmin}
                  disabled={!clearAdmin || adminLoading}
                  aria-busy={adminLoading}
                >
                  {adminLoading ? 'CLEARING...' : 'CLEAR ADMIN'}
                </Button>
              )}
            </div>
          </Stack>
        </Col>
      </Row>

      {/* FOOTER */}
      <Row id='profileFooterRow'>
        <Col id='profileFooterCol'>
          <Stack direction="horizontal" gap={3} id='profileFooter'>
           <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="vr" />
            <div className="p-2">
              <Button
                variant='danger'
                type='button'
                id='deleteProfileBtn'
                onClick={handleDeleteProfile}
                disabled={!deleteProfile}
                aria-label='Delete profile'
              >
                DELETE PROFILE <Trash aria-hidden='true' focusable='false'/>
              </Button>
            </div>
          </Stack>
        </Col>
      </Row>
    </div>
  )
}
