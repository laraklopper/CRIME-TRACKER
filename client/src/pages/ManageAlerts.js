import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function ManageAlerts(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div>
      <Header heading={'MANAGE ALERTS'} loggedIn={loggedIn} currentUser={currentUser}/>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
