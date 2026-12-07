//Home.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import Footer from '../components/Footer'
import AdminRegisForm from '../components/AdminRegisForm';
import { DoorClosedLocked } from 'lucide-react';
import UserConsentList from '../components/UserConsentList';

//====MAIN HOME FUNCTION COMPONENT========
export default function Home(//Export default Home.js function component
   {//PROPS PASSED FROM PARENT COMPONENT (App.js)
    loggedIn,
    setError,
    setCurrentUser,
    currentUser,
    logout
  }
) {
  const [showUserData, setShowUserData] = useState(false)

  const toggleUserData = () => setShowUserData((prev) => !prev)
    /* Display/render AdminRegisForm.js only if the server reports the offer as available:
    the user is not an admin, has not used the one-time offer, is a property OWNER,
    is ADMIN_MIN_AGE (21) or older, is not banned and has been a user for 3 months
    (1 day during development). The rules live in server/models/userSchema.js
    (adminOfferAvailable), so the client and server cannot disagree */
    const showAdminForm = currentUser?.adminOfferAvailable === true

    //==============JSX RENDERING===============
  return (
    <div id='pageContainer' aria-labelledby='pageTitle'>
    {/* ----------Screen Reader Heading------------ */}
    <p className='visually-hidden' id='pageTitle'>HOME/DASHBOARD PAGE</p>
    {/* ============HEADER================== */}
    {/* Render the Header.js component with 'DASHBOARD' as the heading */}
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
      <Row id='eventRow'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <DoorClosedLocked className='eventSlide' color='#000' aria-hidden='true' focusable='false'/>
            </div>
          </div>
        </Col>
      </Row>
      {/* =============================
      SECTION 1:
      =================== */}
      <section id='homeSection1'>
        <div id='dashboardPanal'>
          <Row id='homeRow1'>
        <Col id='welcomeCol1'></Col>
        <Col xs={6} id='welcomeCol2'>
          <span className='welcomeSpan'>
            <h4>WELCOME:</h4>
            <h4>{currentUser.username}</h4>
          </span>
        </Col>
        <Col id='welcomeCol3'/>
      </Row>
      </div>
      </section>
      <section id='homeSection2'>
        <div id='userConsentDiv'>
              <Row id='toggleUsersRow'>
        <Col id='toggleUsersCol1'/>
        <Col xs={5} id='toggleUsersCol2'>
          <Button variant='light' id='toggleUserDataBtn' onClick={toggleUserData} aria-pressed={showUserData}>
            VIEW USER DATA
          </Button>
        </Col>
        <Col id='toggleUsersCol1'/>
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
      <div>

      </div>
        </div>

      </section>

      <div>
      {/* TOGGLE THE ADMIN REGISTRATION FORM based on the requirements 
      for admin registration: 
      - the user is not an admin, has not used the one-time offer, 
      - is a property OWNER
      - is ADMIN_MIN_AGE (21) or older, 
      - is not banned 
      - has been a user for 3 months (1 day during development) */}
  {showAdminForm && (
 <div id='adminRegisPanal'>
 <section>
        <Row id='adminRegisRow'>
          <Col md={12} id='adminRegisCol'>
            <div id='adminRegisDiv'>
              <AdminRegisForm
                setCurrentUser={setCurrentUser}
                setError={setError}
              />
            </div>
          </Col>
        </Row>
         </section>
      </div>
      )}
      </div>
        
      {/* ========FOOTER============= */}
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
