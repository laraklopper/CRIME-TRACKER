import React, { useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Header from '../components/Header'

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
    </div>
  )
}
