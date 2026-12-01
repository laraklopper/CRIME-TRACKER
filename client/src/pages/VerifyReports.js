import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function VerifyReports(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div>
      <Header heading={'VERIFIFICATION'} loggedIn={loggedIn} currentUser={currentUser}/>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
