import React from 'react'
import '../css/componentCSS/Header.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import { NavLink } from 'react-router-dom';
export default function Header(
    {
        loggedIn,
        currentUser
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
        <Col>1 of 3</Col>
        <Col xs={5}>2 of 3 (wider)</Col>
        <Col>3 of 3</Col>
      </Row>

                <Row id='headerRow3'>
                    <Col/>
                    <Col xs={12} md={8}>
                    <div>
                        <nav>
                            <ul>
                                {currentUser && (
                                    <>
                                        <li>
                                            <NavLink to={'/'} className={'refLink'}>DASH BOARD</NavLink>
                                        </li>
                                        <li>
                                            <NavLink to={'/noti'}
                                        </li>
                                    </>
                                )}
                            </ul>
                        </nav>
                    </div>
          
        </Col>
        <Col/>
                </Row>


            </div>
          
        ):(
            <div className='headerPanal'>
                <Row>
                    <Col/>
                </Row>
                <Row>
        <Col>1 of 3</Col>
        <Col xs={5}>
            <span>

            </span>
        </Col>
        <Col>3 of 3</Col>
      </Row>
      <Row>
        <Col>1 of 3</Col>
        <Col xs={6}>2 of 3 (wider)</Col>
        <Col>3 of 3</Col>
      </Row>

            </div>
        )}
    </header>
  )
}
