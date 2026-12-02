import React from 'react'
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import AdminRegisForm from '../components/AdminRegisForm';
export default function Home(
   {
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
  return (
    <div id='pageContainer'>
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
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
      <div>
  {showAdminForm && (
 <div id='adminRegisPanal'>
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
      </div>
      )}
      </div>
    
     
        </div>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
