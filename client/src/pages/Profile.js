import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import Header from '../components/Header'
import Footer from '../components/Footer'
import { dateDisplay } from '../util/dateUtil';
import EditProfile from '../components/EditProfile';
import EditPassword from '../components/EditPassword';
import { Trash } from 'lucide-react';
import UserProfile from '../components/UserProfile';

export default function Profile(
  {
    loggedIn,
    currentUser,
    setError,
    logout
  }
) {
  const [changePswd, setChangePswd] = useState(false)
  const [updateProfile, setUpdateProfile] = useState(false)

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
