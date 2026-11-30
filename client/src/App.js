import React, { useState } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import { Routes } from 'react-router-dom';


export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [loggedIn, setLoggedIn] = useState(false)
  return (
    <>
      <Container>
        <Routes>
          {}
        </Routes>
      </Container>
    </>
  )
}
