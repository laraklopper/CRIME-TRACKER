import React, { useState } from 'react'
import '../css/pagesCSS/Notifications.css'
import '../css/pagesCSS/PageSetup.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import VerifyZoneManager from '../components/VerifyZoneManager'
import AdminRegisForm from '../components/AdminRegisForm'
export default function Notifications(
    {
        loggedIn,
        currentUser,
        logout,
        setError,
        setCurrentUser
    }
) {
const [verifyManager, setVerifyManager] = useState(false)

// const zoneVerification = () => setVerifyManager((prev) => !prev)
const showAdminForm = currentUser?.adminOfferAvailable === true
return (
    <div id='pageContainer'>
        <Header heading={'NOTIFICATIONS'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='notificationSec1'>
        <div id='notificationsPanal'>
        {/* NOTIFICATIONS:
        - ZONE MANAGER VERIFICTION
        - NOTIFY USER IF THEY HAVE BEEN BANNED */}
            <div id='verifyManagerPanal'>
                <Row id='notifyRow1'>
                    <Col id='notifyCol1'/>
                    <Col xs={6} id='notifyCol2'>  
                    {/* NOTIFICATIONS */}
                    {/* ACCEPT ZONE MANAGER FORM */}
                    <VerifyZoneManager/>
                    </Col>
                    <Col id='notifyCol3'/>
                </Row>
                {/* ADMIN NOTIFICATIONS
                - UNVERIFIED ALERTS
                - ADMIN REGISTRATION FORM*/}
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
        </div>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
