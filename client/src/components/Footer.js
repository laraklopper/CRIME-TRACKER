import React from 'react'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';

export default function Footer(
    {
        loggedIn,
        logout
    }
) {
  return (
    <footer>
        {loggedIn ?(
            <div className='footerPanal'>
                

            </div>

        ): (
            <div className='footerPanal'>

            </div>

        )}
    </footer>
  )
}
