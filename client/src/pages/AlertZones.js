import React from 'react'
import '../css/pagesCSS/Zones.css'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function AlertZones({loggedIn, currentUser, logout}) {
  return (
    <div id='pageContainer'>
        <Header heading={'MANAGE ZONES'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section></section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
