import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/Zones.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import AddZoneForm from '../components/AddZoneForm';

export default function AlertZones({loggedIn, currentUser, logout, setError}) {
   const [newZoneData, setNewZoneData] = useState({
          zoneName: '',
          zoneDetails: {
            zoneType: '',
          description: '',
          isPublic: true,
          },
          locationDetails:{
            location: '',
            city: '',
          },
          zoneManager: '',
          isActive: true,
          addedBy: currentUser.Username,
      })

      const addZone = useCallback(async () => {
        try {
              const token = localStorage.getItem('token');//Get JWT token from local storage

      //Conditional rendering to check if token is found
      if (!token) return;//Exit if no token found
const response = await fetch (`http://localhost:3001/zone/addZone`, {
  method: 'POST',
  mode:'cors',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,//Attatch the token in the Authorization header
  },
  body: JSON.stringify(newZoneData)
})
const data = await response.json().catch(() => ({}))// Safely parse JSON (avoid crash if server returns non-JSON)
if (!response.ok) {
        const msg = data?.message || 'Error adding zone';// Use server-provided message if available, otherwise default message
        console.error(msg);// Log the error message to the console for debugging
        throw new Error(msg);// Throw an error to be caught in the catch block
      }

      alert('New zone successfully added');//Notify the user
        } catch (error) {
          // console.error();
          alert(error.message || 'Error adding zone');//Notify the user if an error occurs
          setError('Error saving account', error.message)// Set the error state to display the error in the UI
          
        }
      },[setError, newZoneData])
  return (
    <div id='pageContainer'>
        <Header heading={'MANAGE ZONES'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='manageZoneSec1'>
            <div id='zonesPanal'> 
                      <Row id='AddZoneRow'>
                      <Col id='addZoneCol1'/>
        <Col xs={12} md={8} id='addZoneCol2'>
          <AddZoneForm
            currentUser={currentUser}
            newZoneData={newZoneData}
            setNewZoneData={setNewZoneData}
            addZone={addZone}
          />
        </Col>
        <Col id='addZoneCol3'/>
      </Row>

            </div>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
