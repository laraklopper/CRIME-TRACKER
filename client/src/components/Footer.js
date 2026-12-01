import React, { useEffect, useState } from 'react'
import '../css/componentCSS/Footer.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import ListGroup from 'react-bootstrap/ListGroup';
import { CalendarRange, Clock } from 'lucide-react';
import { dateDisplay, timeDisplay } from '../util/dateUtil';

export default function Footer(
    {
        loggedIn,
        logout
    }
) {
    const [date, setDate] = useState(new Date())

    useEffect(() => {
        const timer = setInterval(() => {
            setDate(new Date())
        }, 10000);
        return () => clearInterval(timer)

    },[])
  return (
    <footer id='footer'>
        {loggedIn ?(
            <div className='footerPanal'>
                <Row id='footerRow1'>
                    <Col id='footerCol1'>
                        <Stack direction="horizontal" gap={3} id='footerTimeStack'>
      <div className="p-2">
       <ListGroup id='footerClock'>
      <ListGroup.Item id='dateItem'>
          <span className='footerClockSpan'>
              <CalendarRange aria-hidden='true' focusable='false'/>
                <h6 className='clockText'>{dateDisplay(date)}</h6>
            </span>
      </ListGroup.Item>
      <ListGroup.Item id='timeItem'>
        <span className='footerClockSpan'>
                <Clock aria-hidden='true' focusable='false'/>
                <h6 className='clockText'>{timeDisplay(date)}</h6>
                </span>
      </ListGroup.Item>
    </ListGroup>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
                    </Col>
                </Row>
                <Row id='footerRow2'>
                    <Col id='footerLogoutCol'>
                    <Stack direction="horizontal" gap={3} id='footerLogoutStack'>
      <div className="p-2"></div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2">
        <Button variant="warning" id='logoutBtn' onClick={logout}>
            LOGOUT
        </Button>
      </div>
    </Stack>
                    </Col>
                </Row>
                <Row id='footerRow3'>
        <Col id='copyRightCol1'/>
        <Col Col xs={12} md={8} id='copyRightCol2'>
            <span id='footerCopyRightSpan'>
            {/* copyright notice */}
                <p className='copyRightText'>© 2026 Crime Tracker. All rights reserved.</p>
            </span>
        </Col>
        <Col id='copyRightCol3'/>
      </Row>
            </div>
        ): (
            <div className='footerPanal'>
    <Row id='footerRow1'>
                    <Col id='footerTimeCol'>
         <Stack direction="horizontal" gap={3} id='footerTimeStack'>
      <div className="p-2">
       <ListGroup id='footerClock'>
      <ListGroup.Item id='dateItem'>
          <span className='footerClockSpan'>
              <CalendarRange aria-hidden='true' focusable='false'/>
                <h6 className='clockText'>{dateDisplay(date)}</h6>
            </span>
      </ListGroup.Item>
      <ListGroup.Item id='timeItem'>
        <span className='footerClockSpan'>
                <Clock aria-hidden='true' focusable='false'/>
                <h6 className='clockText'>{timeDisplay(date)}</h6>
                </span>
      </ListGroup.Item>
    </ListGroup>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="p-2"></div>
    </Stack>
                    </Col>
                </Row>
                <Row id='footerRow2'>
                    <Col id='footerCol2'></Col>
                </Row>
                <Row id='footerRow3'>
        <Col id='copyrightCol1'>1 of 3</Col>
        <Col Col xs={12} md={8} id='copyrightCol2'>
            <span id='footerCopyRightSpan'>
            {/* copyright notice */}
                <p className='copyRightText'>© 2026 Crime Tracker. All rights reserved.</p>
            </span>
        </Col>
        <Col id='copyrightCol3'/>
      </Row>
            </div>

        )}
    </footer>
  )
}
