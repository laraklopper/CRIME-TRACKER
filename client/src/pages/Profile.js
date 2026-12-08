// Profile.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOMS COMPONENTS
import Header from '../components/Header'
import Footer from '../components/Footer'
import EditProfile from '../components/EditProfile';
import EditPassword from '../components/EditPassword';
import UserProfile from '../components/UserProfile';
import UserConsentList from '../components/UserConsentList';
// IMPORT UTILITY FUNCTIONS
import { initialEditProfileData, buildEditProfilePayload, validateEditProfilePayload } from '../util/formUtil';
// IMPORT ICONS FROM LUCIDE REACT
import { UserKey } from 'lucide-react';

//====MAIN PROFILE FUNCTION COMPONENT========
export default function Profile(//Export default Profile.js function component
  {//PROPS PASSED FROM PARENT COMPONENT (App.js)
    loggedIn,
    currentUser,
    setCurrentUser,
    setError,
    logout
  }
) {
  //========STATE VARIABLES==============
  const [editProfileData, setEditProfileData] = useState(() => initialEditProfileData(currentUser))
  const [changePswd, setChangePswd] = useState(false)
  const [updateProfile, setUpdateProfile] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [adminLoading, setAdminLoading] = useState(false)
 const [showUserData, setShowUserData] = useState(false)

  const toggleUserData = () => setShowUserData((prev) => !prev)
  // Reset the edit profile form (blank text fields, consent matches the current user)
  const resetEditProfile = useCallback(() => {
    setEditProfileData(initialEditProfileData(currentUser))
  }, [currentUser])

  /*Send the changed fields to PATCH /users/editProfile.
  Returns true if the profile was updated*/
  const editProfile = useCallback(async() => {
    setError?.(null)// Clear old errors

    const payload = buildEditProfilePayload(editProfileData, currentUser)// Only send changed fields
    // Conditional rendering to stop if nothing was changed
    if (Object.keys(payload).length === 0) {
      const msg = 'No changes to save.'
      setError?.(msg)
      alert(msg)
      return false
    }
    // Conditional rendering to stop if any field is invalid
    const validationError = validateEditProfilePayload(payload)
    if (validationError) {
      setError?.(validationError)
      alert(validationError)
      return false
    }

    const token = localStorage.getItem('token');
    //Conditional rendering to check if token exists
    if (!token) {
      const msg = 'User is not authenticated. Please log in again.'
      setError?.(msg)
      alert(msg)
      return false
    }

    setProfileLoading(true)// Display loading state while saving
    try {
      // Send a PATCH request to the '/editProfile' endpoint. The server identifies the user from the JWT
      const response = await fetch('http://localhost:3001/users/editProfile', {
        method: 'PATCH',//HTTP request method
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',// Specify the Content-Type in the request payload
          'Authorization': `Bearer ${token}`// Attach JWT token for authorization
        },
        body: JSON.stringify(payload)// Convert the changed fields to a JSON string
      })

      const data = await response.json().catch(() => ({}));// Safely parse JSON (avoid crash if server returns non-JSON)
      /* Conditional rendering to check if the response
         is not successful (status code is not in the range 200-299)*/
      if (!response.ok) {
        const errorMessage = data.message || 'Failed to update profile.'
        setError?.(errorMessage)
        console.error('[ERROR: Profile.js, editProfile]', errorMessage)
        alert(errorMessage)
        return false
      }

      // Show the updated details straight away
      if (data.user) {
        setCurrentUser?.(data.user)
        // Keep the stored username in sync if it was changed
        if (data.user.username) localStorage.setItem('username', data.user.username)
        setEditProfileData(initialEditProfileData(data.user))
      } else {
        resetEditProfile()
      }
      console.log('[SUCCESS: Profile.js] Profile successfully updated')
      alert(data.message || 'Profile updated successfully.')
      setUpdateProfile(false)// Close the form
      return true
    } catch (error) {
      const msg = 'Unable to reach the server. Please try again.'
      setError?.(msg)
      console.error('[ERROR: Profile.js, editProfile]', error?.message)
      alert(msg)
      return false
    } finally {
      setProfileLoading(false)// Always re-enable the form, whatever the outcome
    }
  },[setError, setCurrentUser, editProfileData, currentUser, resetEditProfile])

  /*Send a PATCH request to /auth/clearAdmin. The server returns
  a fresh token (without the admin claim) and the updated user*/
  const clearAdmin = useCallback(async() => {
    setError?.(null)// Clear old errors
    const token = localStorage.getItem('token');
    if (!token) {
      const msg = 'User is not authenticated. Please log in again.'
      setError?.(msg)
      alert(msg)
      return
    }

    setAdminLoading(true)
    try {
      const response = await fetch('http://localhost:3001/auth/clearAdmin', {
        method: 'PATCH',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      })
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errorMessage = data.message || 'Failed to remove admin status.'
        setError?.(errorMessage)
        console.error('[ERROR: Profile.js, clearAdmin]', errorMessage)
        alert(errorMessage)
        return
      }
      // Save the new token and show the updated details
      if (data.token) localStorage.setItem('token', data.token)
      if (data.user) setCurrentUser?.(data.user)
      console.log('[SUCCESS: Profile.js] Admin status removed')
      alert(data.message || 'Admin status removed.')
    } catch (error) {
      const msg = 'Unable to reach the server. Please try again.'
      setError?.(msg)
      console.error('[ERROR: Profile.js, clearAdmin]', error?.message)
      alert(msg)
    } finally {
      setAdminLoading(false)
    }
  },[setError, setCurrentUser])

  /*Sends a DELETE request to /users/deleteUser/:id. The server deletes
  the logged-in user's profile (the id must match the JWT), then the
  user is logged out. UserProfile.js asks for confirmation first*/
  const deleteProfile = useCallback(async () => {
    setError?.(null)// Clear old errors
    const token = localStorage.getItem('token')
    //Conditional rendering to check if token and user exist
    if (!token || !currentUser?._id) {
      const msg = 'User is not authenticated. Please log in again.'
      setError?.(msg)
      alert(msg)
      return
    }

    try {
      const response = await fetch(`http://localhost:3001/users/deleteUser/${currentUser._id}`, {
        method: 'DELETE',//HTTP request method
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`// Attach JWT token for authorization
        }
      })

      const data = await response.json().catch(() => ({}));// Safely parse JSON (avoid crash if server returns non-JSON)
      if (!response.ok) {
        const errorMessage = data.message || 'Failed to delete profile.'
        setError?.(errorMessage)
        console.error('[ERROR: Profile.js, deleteProfile]', errorMessage)
        alert(errorMessage)
        return
      }

      console.log('[SUCCESS: Profile.js] Profile deleted')
      alert(data.message || 'Profile deleted successfully.')
      logout?.()// Clear the token and stored user, then redirect to the login page
    } catch (error) {
      const msg = 'Unable to reach the server. Please try again.'
      setError?.(msg)
      console.error('[ERROR: Profile.js, deleteProfile]', error?.message)
      alert(msg)
    }
  },[setError, currentUser, logout])

  const toggleEditProfile = useCallback(() => {
    setUpdateProfile(prev => (!prev))
    setChangePswd(false)
    resetEditProfile()// Always open with a fresh form
  },[resetEditProfile])
    const toggleEditPassword = useCallback(() => {
    setChangePswd(prev => (!prev))
    setUpdateProfile(false)

  },[])

  //========================================
  return (
    <div id='pageContainer'>
      <Header loggedIn={loggedIn} currentUser={currentUser} heading={'PROFILE'}/>
      <Row id='eventRow'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <UserKey size={32}  style={{color: '#000'}} className='eventSlide' aria-hidden='true' focusable='false'/>
            </div>
            </div>
            </Col>
            </Row>
            {/* ==================
            SECTION 1
            ================== */}
      <section id='profileSection1'>
      {/* USER PROFILE */}
      <div id='profilePanal'>
      <UserProfile
      currentUser={currentUser}
      toggleEditProfile={toggleEditProfile}
      toggleEditPassword={toggleEditPassword}
      updateProfile={updateProfile}
      changePswd={changePswd}
      clearAdmin={clearAdmin}
      adminLoading={adminLoading}
      deleteProfile={deleteProfile}
      />
          <div id='editUserDetailPanal'>
            {updateProfile && (
              <div id='editProfilePanal'>
                <Row id='editProfileRow'>
                  <Col id='editProfileCol1'/>
                  <Col xs={12} md={10} id='editProfileCol2'>
                    <div id='editProfileBlock'>
                      <EditProfile
                        currentUser={currentUser}
                        editProfile={editProfile}
                        editProfileData={editProfileData}
                        setEditProfileData={setEditProfileData}
                        resetEditProfile={resetEditProfile}
                        profileLoading={profileLoading}
                      />
                    </div>
                  </Col>
                  <Col id='editProfileCol3'/>
                </Row>
              </div>
            )}
            {changePswd && (
              <div id='editPasswordPanal'>
                <Row id='editPswdRow'>
                  <Col id='editPswdCol1'/>
                  <Col xs={6} id='editPswd2'>
                    <div id='editPswdBlock'>
                      <EditPassword
                        setError={setError}
                        logout={logout}
                      />
                    </div>
                  </Col>
                  <Col id='editPswd3'/>
                </Row>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* =========================
      SECTION 2
      ============= */}
      <section id='profileSection2'>
      <div id='userConsentDiv'>
<Row id='toggleConsentRow'>
          <Col id='toggleUsersCol1'/>
          <Col xs='5' id='toggleUsersCol2'>
            <Button
            variant='light'
            id='toggleUserDataBtn'
            onClick={toggleUserData}
            aria-label={showUserData ? 'Hide Users': 'Show User Data'}
            aria-pressed={showUserData}
            aria-expanded={showUserData}
            aria-controls='consentListPanal'
            >
              {showUserData ? 'Hide Users': 'Show User Data'}
            </Button>
          </Col>
          <Col id='toggleUsersCol3'/>
        </Row>
         {/* TOGGLE THE LIST DISPLAYING USER DATA 
      WHICH USERS GAVE CONSENT TO SHARING */}
        {showUserData && (
          <div id='consentListPanal'>
            <Row id='consentListRow'>
          <Col id='consentListCol1'/>
            <Col md='10' id='consentListCol2'>
              <UserConsentList/>
            </Col>
             <Col id='consentListCol3'/>
             </Row>
          </div>
        )}
      </div>
      </section>
      {/* ============FOOTER======================== */}
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
