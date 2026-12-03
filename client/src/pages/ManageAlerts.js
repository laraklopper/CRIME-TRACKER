import React, { useState } from 'react'
import '../css/pagesCSS/Admin.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AlertVerification from '../components/AlertVerification'

export default function ManageAlerts(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  const [verifyAlert, setVerifyAlert] = useState(false)

  //Function to fetch all unverified alerts
  const fetchAllAlerts = async () => {
    
  }
  return (
    <div id='pageContainer'>
      <Header heading={'MANAGE ALERTS'} loggedIn={loggedIn} currentUser={currentUser}/>
      <section id='manageAlertSec1'>
        <div id='alertVerificationDiv'>
          <AlertVerification/>
        </div>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
