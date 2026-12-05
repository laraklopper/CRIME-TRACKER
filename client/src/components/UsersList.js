import React, { useState } from 'react'
import '../css/componentCSS/Tables.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import UserPanal from './UserPanal';
export default function UsersList() {
    const [banUser, setBanUser] = useState(false)
    const [selectedUserId, setSelectedUserId] = useState()// User Id of the row the panal is open for
  return (
    <div id='usersList'>
          <Row id='userListRow'>
                    <Col id='userListCol'>
                        <div id='usersTableWrapper'>
                            <table id='usersTable'>
                                <thead>
                                    <tr>
                                        <th className='mainTableHead' colSpan={9}>ACTIVE USERS</th>
                                    </tr>
                                    <tr>
                                        <th>#</th>
                                        <th>USERNAME</th>
                                        <th>EMAIL</th>
                                        <th>IS ADMIN</th>
                                        <th>REPUTATION</th>
                                        <th>VERIFIED ALERTS</th>
                                        <th>REJECTED ALERTS</th>
                                        <th>BANNED</th>
                                        <th>{/*view user button  */}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>index</td>
                                        <td>username</td>
                                        <td>email</td>
                                        <td>yes/no</td>
                                        <td>reputation number</td>
                                        <td>verified reports</td>
                                        <td>rejected reports</td>
                                        <td>yes/no</td>
                                        <td><div className='btnDiv'>
                                        <Button
                                        variant='light'
                                        id='viewBtn'
                                        type='button'
                                        // onClick={}
                                        // ARIA ATTRIBUTES
                                         >VIEW</Button>
                                        </div></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Col>
                  </Row>
                  <div>
                        <UserPanal/>
                        {banUser}
                  </div>
                  
    </div>
  )
}
