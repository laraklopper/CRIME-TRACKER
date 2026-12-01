import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Profile(
  {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header loggedIn={loggedIn} currentUser={currentUser} heading={'PROFILE'}/>
      <section id='profileSection1'>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
