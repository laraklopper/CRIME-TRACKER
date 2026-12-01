import React from 'react'
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Home(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='homePageSection'>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
