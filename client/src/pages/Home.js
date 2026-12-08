//Home.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
// IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import Footer from '../components/Footer'
import AdminRegisForm from '../components/AdminRegisForm';
import { DoorClosedLocked } from 'lucide-react';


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
      <Row>
        <Col/>
        <Col md='10' xs='12'>
          <div id='criticalAlertsWapper'>
            <table>
              <thead>
                <tr>
                  <th colSpan={5}>CRITICAL ALERTS</th>
                </tr>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>category</th>
                  <th>Date Reported</th>
                  <th>Confirmations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#</td>
                  <td>title</td>
                  <td>category</td>
                  <td>Date Reported</td>
                  <td>confirmations</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Col>
        <Col/>
      </Row>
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
 <section  id='homeSection2'>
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
