import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Header from '../components/Header'

export default function Login({loggedIn, currentUser}) {
  return (
    <div id='pageContainer'>
        <Header mainHeader={'LOGIN'} loggedIn={loggedIn} currentUser={currentUser}/>
    </div>
  )
}
