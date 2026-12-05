import React from 'react'
import '../css/pagesCSS/Admin.css'

import Header from '../components/Header'
import Footer from '../components/Footer'
import UsersList from '../components/UsersList'

export default function Users(
   {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'MANAGE USERS'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='usersSection1'>
        <div id='usersDiv'>
          <UsersList
            currentUser={currentUser}
            setError={setError}
          />
        </div>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
