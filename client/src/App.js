import React, { useState } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import { Route, Routes } from 'react-router-dom';


export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [loggedIn, setLoggedIn] = useState(false)
  return (
    <>
      <Container>
        <Routes>
          {loggedIn ? (
            <div>
              
            </div>
          ):(
            <div>
              <Route exact path='/'/>
            </div>
          )}
        </Routes>
      </Container>
    </>
  )
}
