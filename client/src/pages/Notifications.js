import React from 'react'
import '../css/pagesCSS/Notifications.css'
import '../css/pagesCSS/PageSetup.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

export default function Notifications(
    {
        loggedIn,
        currentUser,
        logout
    }
) {
  return (
    <div id='pageContainer'>
        <Header heading={'NOTIFICATIONS'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='notificationSec1'>
            <div id='notificationPanal'>
                <Row id='notifyRow1'>
                    <Col id='notifyCol1'/>
                    <Col md='10' xs={12} id='notifyCol2'>  
                    {/* NOTIFICATIONS */}
                    {/* ACCEPT ZONE MANAGER FORM */}
                    </Col>
                    <Col id='notifyCol3'/>
                </Row>
            </div>

        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
