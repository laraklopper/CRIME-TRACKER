import React from 'react'
import '../css/pagesCSS/Zones.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import AddZoneForm from '../components/AddZoneForm';

export default function AlertZones({loggedIn, currentUser, logout}) {
  return (
    <div id='pageContainer'>
        <Header heading={'MANAGE ZONES'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='manageZoneSec1'>
            <div id='zonesPanal'> 
                      <Row id='AddZoneRow'>
                      <Col id='addZoneCol1'/>
        <Col xs={12} md={8} id='addZoneCol2'>
          <AddZoneForm
            currentUser={currentUser}
          />
        </Col>
        <Col id='addZoneCol3'/>
      </Row>

            </div>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
