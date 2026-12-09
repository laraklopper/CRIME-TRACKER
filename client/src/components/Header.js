import React from 'react'
import '../css/componentCSS/Header.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import { NavLink } from 'react-router-dom';
export default function Header(
    {
        loggedIn,
        currentUser,
        heading,
        mainHeader
    }
) {
  return (
    <header id='header'>
        {loggedIn ? (
            <div className='headerPanal'>   
                <Row id='headerRow1'>
                    <Col></Col>
                </Row>
                <Row id='headerRow2'>
                    <Col id='headingCol1'/>
                    <Col xs={5} id='headingCol2'>
                        <span className='headingSpan'>
                            <h1 className='appHeading'>ACTIVE ALERT</h1>
                            <h2 className='pageHeading'>{heading}</h2>
                        </span>
                    </Col>
                    <Col id='headingCol3'/>
                </Row>
                <Row id='headerRow3'>
                    <Col id='navCol1'/>
                    <Col xs={12} md={10} id='navCol2'>
                    <div id='navDiv'>
                        <nav id='navigation'>
                            <ul id='navbar'>
                            <Stack gap={3} id='navStack'>
                            {currentUser && (
                            <div className="p-2" id='navBlock1'>
                                <li className='linkItem'>
                                    <NavLink to={'/'} className='refLink'>DASH BOARD</NavLink>
                                </li>
                                <li className='linkItem'>
                                    <NavLink to={'/notify'} className='refLink'>NOTIFICATIONS</NavLink>
                                </li>
                                <li className='linkItem'>
                                    <NavLink to={'/alerts'} className='refLink'>ALERTS</NavLink>
                                </li>
                                <li className='linkItem'>
                                    <NavLink to={'/report'} className='refLink'>REPORT</NavLink>
                                </li>
                                <li className='linkItem'>
                                    <NavLink to={'/profile'} className='refLink'>PROFILE</NavLink>
                                </li>
                            </div>
                            )}
                            {currentUser.admin && (
                                <div className="p-2" id='navBlock2'>
                                    <li className='linkItem'>
                                        <NavLink to={'/manageAlerts'} className='refLink'>MANAGE ALERTS</NavLink>
                                    </li>
                                    <li className='linkItem'>
                                        <NavLink to={'/zones'} className='refLink'>MANAGE ZONES</NavLink>
                                    </li>
                                    <li className='linkItem'>
                                        <NavLink to={'/manageUsers'} className='refLink'>USERS</NavLink>
                                    </li>
                                </div>
                                )}
                            </Stack>      
                            </ul>
                        </nav>
                    </div>
        </Col>
        <Col id='navCol3'/>
                </Row>
            </div>
        ):(
            <div className='headerPanal'>
                <Row id='headerRow1'>
                    <Col/>
                </Row>
                <Row id='headerRow2'>
            <Col/>
            <Col xs={5}>
            <span className='headingSpan'>
                <h1>ACTIVE ALERT</h1>
                <h2>{mainHeader}</h2>
            </span>
        </Col>
        <Col/>
      </Row>
      <Row id='headerRow3'>
        <Col/>
        <Col xs={6} id='navbarCol2'>
            <nav id='navigation'>
                <ul id='mainNavbar'>
                    <li>
                        <NavLink to={'/'} className='refLink'>LOGIN</NavLink>
                    </li>
                    <li>
                        <NavLink to={'/reg'} className='refLink'>REGISTRATION</NavLink>
                    </li>
                </ul>
            </nav>
        </Col>
        <Col/>
      </Row>

            </div>
        )}
    </header>
  )
}
