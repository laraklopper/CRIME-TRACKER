import React, { useCallback, useState } from 'react'
import '../css/componentCSS/Tables.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import UserPanal from './UserPanal';
import BanUserForm from './BanUserForm';
export default function UsersList({
    currentUser,
    setError
}) {
    const [banUser, setBanUser] = useState(false)
    // const [selectedUserId, setSelectedUserId] = useState()// User Id of the row the panal is open for

    const toggleBanUser = () => setBanUser((prev) => !prev)

    const submitUserBan = useCallback(async (params) => {
        try {
            const token = localStorage.getItem('token')
            const response = await fetch('http://localhost/users/ban', {
                method: 'PATCH',
                mode:'cors',
                headers: {
                    'Content-Type': 'application/json'
                }
            })
        } catch (error) {
            
        }

    },[])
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
                        <UserPanal
                            banUser={banUser}
                            toggleBanUser={toggleBanUser}
                        />
                        {banUser && (
                            <div id='banUserPanal'>
                                  <Row id='banUserRow'>
        <Col id='banUserCol1'/>
        <Col xs={6} id='banUserCol2'>
            <div id='banUserBlock'>
                            <BanUserForm
                                currentUser={currentUser}
                            />

            </div>
        </Col>
        <Col id='banUserCol3'/>
      </Row>
                            </div>
                        )}
                  </div>
                  
    </div>
  )
}
