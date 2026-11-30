import React, { useState } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import { Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedUserRoute from './'

export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [loggedIn, setLoggedIn] = useState(false)
  return (
    <>
      <Container>
        <Routes>
          {loggedIn ? (
            <div>
              <Route exact path='/' element={
                <ProtectedUserRoute></ProtectedUserRoute>
              }
            </div>
          ):(
            <div>
              <Route exact path='/' element={
                <Login loggedIn={loggedIn} currentUser={currentUser}/>
              }/>
              <Route path='/reg' element={
                <Register loggedIn={loggedIn} currentUser={currentUser}/>
              }/>
            </div>
          )}
        </Routes>
      </Container>
    </>
  )
}
