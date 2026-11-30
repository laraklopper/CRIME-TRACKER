import React, { useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import RegistrationForm from '../components/RegistrationForm'

export default function Register(
   {
    loggedIn,
    currentUser
  }
) {
  const [newUserData, setNewUserData] = useState({
      username: '',
  fullName: {
    firstName: '',
    lastName: ''
  },
  dateOfBirth: '',
  contactDetails: {
    email: '',
    phoneNumber: '',
  },
  address:{
    line1: '',
    line2:'',
    city: '',
    province: '',
  },
  residentialStatus: '',
  reputation: '',
  admin:false,
  dataConsent: false,
  optionalDataConsent: false,
  password: '',
  })
  //=======================================
  return (
    <div id='pageContainer'>
      <Header mainHeader={'REGISTER'}  currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='regisSection'>
        <Row id='regisSection'>
        <Col id='regisCol'>
          <div id='regisPanal'>
            <RegistrationForm
              newUserData={newUserData}
              setNewUserData={setNewUserData}
            />
          </div>
        </Col>
      </Row>
      </section>
    </div>
  )
}
