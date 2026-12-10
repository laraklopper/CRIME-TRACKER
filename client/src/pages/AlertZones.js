import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/Zones.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import Header from '../components/Header'
import Footer from '../components/Footer'
import AddZoneForm from '../components/AddZoneForm';
import ZonesList from '../components/ZonesList';

// Empty AddZoneForm values (also used by the CLEAR FORM button)
const EMPTY_ZONE = {
  zoneName: '',
  zoneDetails: {
    zoneType: '',
    description: '',
    city: '',
    isPublic: true,
  },
  zoneManager: '',
  isActive: true,
}

export default function AlertZones({loggedIn, currentUser, logout, setError}) {
  const [newZoneData, setNewZoneData] = useState(EMPTY_ZONE)
  const [showZones, setShowZones] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [zonesReloadKey, setZonesReloadKey] = useState(0)// Increased after a zone is added to reload ZonesList

  const toggleZones = () => setShowZones((prev) => !prev)
  // Reset the form to its empty values
  const clearForm = useCallback(() => setNewZoneData(EMPTY_ZONE), [])

  /*POST /zones/addZone
  addedBy is taken from the JWT on the server, so it is not sent in the body*/
  const addZone = useCallback(async () => {
    const token = localStorage.getItem('token');//Get JWT token from local storage
    //Conditional rendering to check if token is found
    if (!token) {
      setError('You must be logged in to add a zone.')
      return;//Exit if no token found
    }
    setSubmitting(true)
    try {
      const response = await fetch(`http://localhost:3001/zones/addZone`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,//Attatch the token in the Authorization header
        },
        body: JSON.stringify(newZoneData)
      })
      const data = await response.json().catch(() => ({}))// Safely parse JSON (avoid crash if server returns non-JSON)
      if (!response.ok) {
        throw new Error(data?.message || 'Error adding zone');
      }
      setError(null)
      alert(data.message || 'New zone successfully added');//Notify the user
      clearForm()
      setZonesReloadKey((prev) => prev + 1)// Show the new zone (and its PENDING manager) in the list
    } catch (error) {
      console.error('[ERROR: AlertZones.js, addZone]', error.message);
      alert(error.message || 'Error adding zone');//Notify the user if an error occurs
      setError(`Error adding zone: ${error.message}`)// Set the error state to display the error in the UI
    } finally {
      setSubmitting(false)
    }
  }, [setError, newZoneData, clearForm])

  return (
    <div id='pageContainer'>
        <Header heading={'MANAGE ZONES'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='manageZoneSec1'>
            <div id='zonesPanal'>
              <Row id='AddZoneRow'>
                <Col id='addZoneCol1' xs={0}/>
                <Col xs={12} md={8} id='addZoneCol2'>
                  <div id='addZonePanal'>
                    <AddZoneForm
                      currentUser={currentUser}
                      newZoneData={newZoneData}
                      setNewZoneData={setNewZoneData}
                      addZone={addZone}
                      clearForm={clearForm}
                      submitting={submitting}
                    />
                  </div>
                </Col>
                <Col id='addZoneCol3' xs={0}/>
              </Row>
            </div>
            
        </section>
        
        <section id='manageZoneSec2'>
         <Row id='toggleZonesRow'>
        <Col xs={0} id='toggleZonesCol1'/>
        <Col xs={5} id='toggleZonesCol2'>
        <div id='toggleZonesBlock'>
 <Button
          variant='light'
          onClick={toggleZones}
          id='toggleZonesBtn'
          type='button'
          // ARIA ATTRIBUTES:
          aria-pressed={showZones}
          aria-expanded={showZones}
          aria-label={showZones ? 'Hide Zones' : 'Show Zones'}
          >
          {showZones ? 'HIDE ZONES' : 'SHOW ZONES'}
          </Button>
        </div>
         
        </Col>
        <Col xs={0} id='toggleZonesCol3'/>
      </Row>
      {showZones && (
<div id='zonesListPanal'>
              <Row id='zonesListRow'>
                <Col id='zonesListCol1'/>
                <Col xs={12} md={10} id='zonesListCol2'>
                  <ZonesList reloadKey={zonesReloadKey} setError={setError}/>
                </Col>
                <Col id='zonesListCol3'/>
              </Row>
            </div>
      )}
          
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
