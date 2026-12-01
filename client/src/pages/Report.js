import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Reports.css'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Report(
  {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'REPORT'} currentUser={currentUser} loggedIn={loggedIn}/>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
