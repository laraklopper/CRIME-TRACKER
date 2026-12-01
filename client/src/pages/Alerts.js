import React from 'react'
import '../css/pagesCSS/Alert.css'
import '../css/pagesCSS/PageSetup.css'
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
    <div id='pageContainer'>
      <Header heading={'ALERTS'} currentUser={currentUser} loggedIn={loggedIn}/>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
