import React, { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function ManageAlerts(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  const [verifyAlert, setVerifyAlert] = useState(false)
  return (
    <div>
      <Header heading={'MANAGE ALERTS'} loggedIn={loggedIn} currentUser={currentUser}/>
      <section>
        
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
