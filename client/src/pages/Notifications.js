import React, { useState } from 'react'
import '../css/pagesCSS/Notifications.css'
import '../css/pagesCSS/PageSetup.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import VerifyZoneManager from '../components/VerifyZoneManager'

export default function Notifications(
    {
        loggedIn,
        currentUser,
        logout
    }
) {
const [verifyManager, setVerifyManager] = useState(false)

const zoneVerification = () => setVerifyManager((prev) => !prev)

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
            </div>
        </div>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
