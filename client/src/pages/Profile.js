import React, { useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Profile(
  {
    loggedIn,
    currentUser,
    logout
  }
) {
  const [changePswd, setChangePswd] = useState(false)
  const [updateProfile, setUpdateProfile] = useState(false)
  return (
    <div id='pageContainer'>
      <Header loggedIn={loggedIn} currentUser={currentUser} heading={'PROFILE'}/>
      <section id='profileSection1'>
        <div id='profileDiv'>
          <Row id='profileRow1'>
            <Col id='profileCol1'>
              <div id='profilePanal'>
                <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">
        <Button
        variant='warning'
        >
          EDIT PROFILE
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='warning'
        >
          EDIT PASSWORD
        </Button>
      </div>
    </Stack>
    <div id='profileBody'>
          <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
    <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>


    </div>
<Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="vr" />
      <div className="p-2">Third item</div>
    </Stack>

              </div>
            </Col>
          </Row>
        </div>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
