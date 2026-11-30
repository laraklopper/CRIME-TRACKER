import React from 'react'
import Header from '../components/Header'

export default function Home(
   {
    loggedIn,
    currentUser
  }
) {
  return (
    <div>
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
    </div>
  )
}
