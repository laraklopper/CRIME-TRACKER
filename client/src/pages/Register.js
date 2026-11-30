import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Header from '../components/Header'

export default function Register(
   {
    loggedIn,
    currentUser
  }
) {
  return (
    <div id='appContainer'>
      <Header mainHeader={'REGISTER'}  currentUser={currentUser} loggedIn={loggedIn}/>
    </div>
  )
}
