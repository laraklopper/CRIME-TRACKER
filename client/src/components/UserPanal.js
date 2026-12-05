import React from 'react'
import '../css/componentCSS/Details.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { PenOff, X } from 'lucide-react';

export default function UserPanal({
  banUser,
  toggleBanUser,
  setSelectedUser
}) {
  return (
    <div id='userPanal' role='group'>
        <Row id='userHeadRow'>
            <Col id='userHeadCol'>
                <Stack direction="horizontal" gap={3} id='userHeadStack'>
      <div className="p-2">
        <span className='dataHeadSpan'>
            <h5>#</h5>
            <h5>@ USERNAME</h5>
        </span>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='warning'
        id='closePanalBtn'
        onClick={() => setSelectedUser(null)}
        >
        <X/> CLOSE

        </Button>
      </div>
    </Stack>
            </Col>
        </Row>
        <Row id='userBodyRow'>
            <Col xs={6} id='userBodyCol1'>
                    <Stack gap={3} id='userBodyStack1'>
      <div className="p-2">
      {/* USERNAME */}
        <span className='dataSpan'>
            <p className='detailLabel'>USERNAME:</p>
            <p className='detailValue'>username</p>
        </span>
      </div>
      <div className="p-2">
      {/* CONTACT DETAILS */}
       <label className='nestedDetailLabel'>CONTACT DETAILS:</label>
       <div className='detailsGroup'>
       <span className='dataSpan'>
            <p className='detailLabel'>EMAIL:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>CONTACT NUMBER</p>
            <p className='detailValue'></p>
        </span>
       </div>
      </div>
      <div className="p-2">
      <label className='nestedDetailLabel'>ADDRESS:</label>
        <div className='detailsGroup'>
       <span className='dataSpan'>
            <p className='detailLabel'>STREET ADDRESS:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>ADDRESS LINE 2:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>CITY/TOWN:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>PROVINCE:</p>
            <p className='detailValue'></p>
        </span>
       </div>
      </div>
       <div className="p-2">
       <label className='nestedDetailLabel'>REPORTS/ALERTS:</label>
       <div>
 <span className='dataSpan'>
            <p className='detailLabel'>VERIFIED:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>REJECTED:</p>
            <p className='detailValue'></p>
        </span>
       </div>
       
      </div>
    </Stack>

            </Col>
        <Col xs={6} id='userBodyCol2'>
         <Stack gap={3} id='userBodyStack2'>
      <div className="p-2">
        <label className='nestedDetailLabel'>FULL NAME:</label>
        <div className='detailGroup'>
             <span className='dataSpan'>
            <p className='detailLabel'>FIRST NAME:</p>
            <p className='detailValue'></p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>LAST NAME:</p>
            <p className='detailValue'></p>
        </span>
        </div>
      </div>
      <div className="p-2">
         <span className='dataSpan'>
            <p className='detailLabel'>RESIDENTIAL STATUS:</p>
            <p className='detailValue'></p>
        </span>
      </div>
      <div className="p-2">
         <span className='dataSpan'>
            <p className='detailLabel'>REPUTATION:</p>
            <p className='detailValue'></p>
        </span>
      </div>
    </Stack>

        </Col>
        </Row>
        <Row id='userFootRow'>
            <Col id='userFootCol'>
 <Stack direction="horizontal" gap={3} id='userFootStack'>
      <div className="p-2">
        <h5>DATE ADDED:</h5>
      </div>
      <div className="p-2 ms-auto">
        {/* Conditional rendering */}
        <span className='bannedStatus'></span>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='toggleBanUserFormBtn'
        onClick={toggleBanUser}
        aria-label={banUser ? 'Hide Form' : 'Ban User'}
        aria-pressed={banUser}
        aria-expanded={banUser}
        >
        {banUser ? (
          <>
            <X aria-hidden='true' focusable='false' role='img'/>HIDE FORM
          </>
        ):(
          <>
          <PenOff aria-hidden='true' focusable='false' role='img'/>  BAN USER 
          </>
        )}
          
        </Button>
      </div>
    </Stack>
            </Col>
        </Row>
    </div>
  )
}
