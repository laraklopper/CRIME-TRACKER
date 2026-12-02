import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import EditProfile from '../components/EditProfile';
import EditPassword from '../components/EditPassword';
import UserProfile from '../components/UserProfile';
import { initialUserData } from '../util/formUtil';

export default function Profile(
  {
    loggedIn,
    currentUser,
    setError,
    logout
  }
) {
  const [editProfileData, setEditProfileData] = useState(initialUserData)
  const [changePswd, setChangePswd] = useState(false)
  const [updateProfile, setUpdateProfile] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)

  const editProfile = useCallback(async() => {
    setError?.(null)// Clear old errors
    setProfileLoading(true)// Display loading state while saving
    try {
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:3001/users/editProfile/:id', {
        method: 'PATCH',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

        const data = await response.json().catch(() => ({}));// Safely parse JSON (avoid crash if server returns non-JSON)
      /* Conditional rendering to check if the response
         is not successful (status code is not in the range 200-299)*/
      if (!response.ok) {
        setError?.(data.message || 'Failed to update profile.')
        return false
      }
    } catch (error) {
      setError()
    }
  },[setError])
  const toggleEditProfile = useCallback(() => {
    setUpdateProfile(prev => (!prev))
    setChangePswd(false)
  },[])
    const toggleEditPassword = useCallback(() => {
    setChangePswd(prev => (!prev))
    setUpdateProfile(false)

  },[])
  return (
    <div id='pageContainer'>
      <Header loggedIn={loggedIn} currentUser={currentUser} heading={'PROFILE'}/>
      <section id='profileSection1'>
      {/* USER PROFILE */}
      <div id='profilePanal'>
      <UserProfile
      currentUser={currentUser}
      toggleEditProfile={toggleEditProfile}
      toggleEditPassword={toggleEditPassword}
      updateProfile={updateProfile}
        changePswd={changePswd}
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
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
