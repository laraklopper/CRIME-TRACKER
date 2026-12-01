import React from 'react'
import Header from '../components/Header'

export default function Users(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div>
      <Header heading={'MANAGE USERS'} currentUser={currentUser} loggedIn={loggedIn}/>
    </div>
  )
}
