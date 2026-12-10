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
import { DoorClosedLocked } from 'lucide-react';
import { NavLink } from 'react-router-dom';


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
      <Row id='linkRow'>
        <Col xs={0} id='linkRow1'/>
        <Col md={6} xs={6} id='linkRow2'>
          <NavLink to={'/report'} className='pageLink'>REPORT</NavLink>
        </Col>
        <Col xs={0} id='linkRow3'/>
      </Row>
      </div>
      </section>
      {/* ========FOOTER============= */}
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
