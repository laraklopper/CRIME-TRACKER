import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Alerts(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div>
      <Header heading={'ALERTS'} currentUser={currentUser} loggedIn={loggedIn}/>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
