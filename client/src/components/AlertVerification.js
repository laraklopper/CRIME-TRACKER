import React from 'react'
import '../css/componentCSS/Tables.css'
import '../css/componentCSS/Details.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Trash, X } from 'lucide-react';

export default function AlertVerification() {
  return (
    <div id='adminAlertsList'>
      <div className='alertsTableWrapper'>
         <Row id='verificationRow'>
        <Col id='verificationCol'>
            <table id='alertVerifyTable'>
                <thead>
                    <tr>
                        <th className='mainTableHead' colSpan={7} style={{textAlign: 'center'}}>UNVERIFIED ALERTS LIST</th>
                    </tr>
                    <tr>
                        <th>#</th>
                        <th>TITLE</th>
                        <th>CATEGORY</th>
                        <th>SEVERITY</th>
                        <th>REPORTED BY</th>
                        <th>DATE REPORTED</th>
                        <th>{/*VIEW BUTTON*/}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>index</td>
                        <td>title</td>
                        <td>Category</td>
                        <td>severity</td>
                        <td>reported</td>
                        <td>date reported</td>
                        <td>
                            <div>
                                <Button 
                                variant='light'
                                id='viewReportBtn'>
                                    VIEW
                                </Button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        
        </Col>
         </Row>
      </div>
      {/* PANAL */}
      <div id='adminAlertPanal'>
        <Row id='adminAlertHeadRow'>
            <Col id='adminAlertHeadCol'>
            <Stack direction="horizontal" gap={3} id='adminAlertHeadStack'>
                <div className="p-2">
                    <span className='adminAlertHeadSpan'>
                        <h5>REPORDTED BY:</h5>
                        <h5>username</h5>
                    </span>
                </div>
                <div className="p-2 ms-auto">
                    <span className='adminAlertHeadSpan'>
                        <h5>DATE:</h5>
                        <h5>date reported</h5>
                    </span>
                </div>
                <div className="vr" />
                <div className="p-2">
                    <Button
                    variant='warning'
                    id='closePanalBtn'
                    >
                        <X/> CLOSE
                    </Button>
                </div>
             </Stack>
            </Col>
        </Row>
         <Row id='adminAlertBodyRow'>
        <Col xs={6} id='adminAlertBodyCol1'>
             <Stack gap={3} id='adminAlertBodyStack1'>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </Col>
        <Col xs={6} id='adminAlertBodyCol2'>
                 <Stack gap={3} id='adminAlertBodyStack2'>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        </Col>
      </Row>
      <Row id='adminAlertFootRow'>
        <Col id='adminAlertFootCol'>
            <Stack direction="horizontal" gap={3} id='adminAlertFootStack'>
      <div className="p-2">

      </div>
      <div className="p-2 ms-auto">
        <Button
        variant='success'
        id='verifyAlertBtn'
        type='button'
        // onClick={}
        >
            VERIFY
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='deleteItemBtn'
        // onClick={}
        type='button'
        >
            <Trash/> DELETE
        </Button>
      </div>
    </Stack>
        </Col>
      </Row>
      </div>

    </div>
  )
}
