import React, { useState } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import { Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedUserRoute from './protectedRoutes/ProtectedUserRoute'
import Home from './pages/Home';
import Alerts from './pages/Alerts';
import Report from './pages/Report';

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
                <ProtectedUserRoute>
                  <Home/>
                </ProtectedUserRoute>
              }/>
              <Route path='/alerts' element={
                <ProtectedUserRoute>
                  <Alerts/>
                </ProtectedUserRoute>
              }/>
              <Route path='/report' element={
                <ProtectedUserRoute>
                  <Report/>
                </ProtectedUserRoute>
              }/>
              <Route path='/profile' element={
                <ProtectedUserRoute>
                  <Profile/>
                </ProtectedUserRoute>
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
