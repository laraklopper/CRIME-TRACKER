import React from 'react'
import '../css/componentCSS/UserProfile.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { dateDisplay } from '../util/dateUtil';
import { Trash } from 'lucide-react';
export default function UserProfile({
  currentUser,
  toggleEditProfile,
  toggleEditPassword,
  updateProfile,
  changePswd
}) {
  return (
    <div id='userProfile'>
        <Row id='profileHeaderRow'>
            <Col id='profileHeaderCol'>
               <Stack direction="horizontal" gap={3} id='profileHeader' style={{borderBottom: 'solid 2px'}}>
      <div className="p-2" id='profileHeadBlock'>
        <h4 id='profileHeading'>@{currentUser.username}</h4>
      </div>
      <div className="p-2 ms-auto">
        <Button
        variant='warning'
        type='button'
        onClick={toggleEditProfile}
        id='toggleEditProfileBtn'
        aria-pressed={updateProfile}
        aria-expanded={updateProfile}
        aria-label={updateProfile ? 'Hide Form': 'Edit Profile'}
        aria-controls='editProfilePanal'
        >
          {updateProfile ? 'Hide Form': 'Edit Profile'}
        </Button>
      </div>
      <div className="vr" style={{width: '2px'}}/>
      <div className="p-2">
        <Button
        variant='warning'
        id='toggleEditPswdBtn'
        onClick={toggleEditPassword}
        type='button'
        aria-pressed={changePswd}
        aria-expanded={changePswd}
        aria-label={changePswd ? 'Hide Password': 'Edit Password'}
        aria-controls='editPasswordPanal'
        >
          {changePswd ? 'Hide Form': 'Edit Password'}
        </Button>
      </div>
    </Stack>
            </Col>
          </Row>
              <Row id='profileBodyRow'>
        <Col xs={6} id='profileBodyCol1'>
          <Stack gap={3}>
      <div className="p-2">
      {/* Username */}
        <span className='userDataSpan'>
          <p className='userDataLabel'>USERNAME:</p>
          <p className='userDataValue'>{currentUser.username}</p>
        </span>
      </div>
      <div className="p-2" id='userContactBlock'>
      <h6 className='nestedUserLabel'>CONTACT DETAILS:</h6>
        <div className='userDataGroup'>
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>EMAIL</p>
            <p className='userDataValue'>{currentUser.contactDetails.email}</p>
          </span>
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>CONTACT NUMBER:</p>
            <p className='userDataValue'>{currentUser.contactDetails.contactNumber}</p>
          </span>
        </div>
      </div>
      <div className="p-2" id='profileAddressBlock'>
        <h6 className='nestedUserLabel'>ADDRESS:</h6>
        <div className='userDataGroup'>
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>STREET ADDRESS:</p>
            <p className='userDataValue'>{currentUser.address.streetAddress}</p>
          </span>
          {/* line 2:  */}
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>ADDRESS LINE 2:</p>
            <p className='userDataValue'>{currentUser.address.line2 || 'N/A'}</p>
          </span>
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>CITY/TOWN:</p>
            <p className='userDataValue'>{currentUser.address.city}</p>
          </span>
          <span className='nestedDataSpan'>
            <p className='userDataLabel'>PROVINCE</p>
            <p className='userDataValue'>{currentUser.address.province}</p>
          </span>
        </div>
      </div>
      <div className="p-2" id='profileConsentBlock'>
      <h6 className='nestedUserLabel'>CONSENT GIVEN:</h6>
        <span className='dataListSpan'>
         {/* DISPLAY IF NO CONSENT WAS GIVEN */}
         <ul className='userConsentList'>
          <li className='userDataListValue'><i>NONE</i></li>
         </ul>
         {/* DISPLAY THE ITEMS WHERE CONSENT WAS GIVEN */}
         <ul className='userConsentList'>
          <li className='userDataListValue'><i>FULL NAME</i></li>
          <li className='userDataListValue'><i>CONTACT DETAILS:</i></li>
          <li className='userDataListValue'><i>ADDRESS</i></li>
         </ul>
        </span>
        <div>
        </div>
      </div>
    </Stack>
        </Col>
        <Col xs={6} id='profileBodyCol2'>
          <Stack gap={3}>
      <div className="p-2" id='profileFullNameBlock'>
        <h6 className='nestedUserLabel'>FULL NAME:</h6>
        <div className='userDataGroup'>
        <span className='nestedDataSpan'>
          <p className='userDataLabel'>FIRST NAME:</p>
          <p className='userDataValue'>{currentUser.fullName.firstName}</p>
        </span>
<span className='nestedDataSpan'>
          <p className='userDataLabel'>LAST NAME:</p>
          <p className='userDataValue'>{currentUser.fullName.lastName}</p>
        </span>
        </div>
      </div>
      <div className="p-2">
        <span className='userDataSpan'>
          <p className='userDataLabel'>DATE OF BIRTH:</p>
          <p className='userDataValue'>{dateDisplay(currentUser.dateOfBirth)}</p>
        </span>
      </div>
      <div className="p-2">
        <span className='userDataSpan'>
          <p className='userDataLabel'>RESIDENTIAL STATUS:</p>
          <p className='userDataValue'>{currentUser.residentialStatus}</p>
        </span>
      </div>
      <div className="p-2" id='profileAdminStatus'>
        <span className='userDataSpan'>
          <p className='userDataLabel'>IS ADMIN:</p>
          <p className='userDataValue'>YES/NO</p>
          {/* YES/NO */}
        </span>
        <Button variant='danger' id='clearAdminBtn'>CLEAR ADMIN</Button>
      </div>
    </Stack>
        </Col>
      </Row>
       <Row id='profileFooterRow'>
            <Col id='profileFooterCol'>
              <Stack direction="horizontal" gap={3} id='profileFooter'>
      <div className="p-2">
      </div>
      <div className="p-2 ms-auto">
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='deleteProfileBtn'
        type='button'
        // ARIA ATTRIBUTES:
        >
          DELETE PROFILE<Trash aria-hidden='true' focusable='false'/>
        </Button>
      </div>
    </Stack>
            </Col>
          </Row>
    </div>
  )
}
