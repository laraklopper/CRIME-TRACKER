import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Profile.css'
import Header from '../components/Header'

export default function Profile(
  {
    loggedIn,
    currentUser
  }
) {
  return (
    <div id='pageContainer'>
      <Header loggedIn={loggedIn} currentUser={currentUser} heading={'PROFILE'}/>
    </div>
  )
}
