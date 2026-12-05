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
    const [selectedUser, setSelectedUser] = useState(null)// User shown in the panal

    const toggleBanUser = () => setBanUser((prev) => !prev)

    const submitUserBan = useCallback(async (params) => {
        try {
            const token = localStorage.getItem('token')
            const response = await fetch('http://localhost/users/ban', {
                method: 'PATCH',
                mode:'cors',
                headers: {
                   'Content-Type': 'application/json',// Specify the content type as JSON
                    'Authorization': `Bearer ${token}`//Attatch the token in the Authorization header
                }
            })
            const data = await response.json().catch(() => ({}))
        } catch (error) {
            setError()
        }finally{
            
        }

    },[])

    const viewUser = useCallback(async (id) => {
        setError(null)
        try {
            const token = localStorage.getItem('token')
            const response = await fetch (`http://localhost:3001/users/fetchUser/${id}`, {
                method : 'GET',
                mode: 'cors',
                headers:{

                }
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) {
                
            }
        } catch (error) {
            
        }
        
    },[])
//================JSX RENDERING================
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
                                    {/* Index */}
                                        <td>index</td>
                                        {/* Username */}
                                        <td>username</td>
                                        {/* contactDetails.email */}
                                        <td>email</td>
                                        {/* if an admin is yes user panal view button is
                                        disabled */}
                                        <td>yes/no</td>
                                        {/* user reputation(can only be viewed by admin users) */}
                                        <td>reputation number</td>
                                        {/* How many reports by the user were verified */}
                                        <td>verified reports</td>
                                        {/* How many reports by the user were rejected(deleted) by
                                        admin users */}
                                        <td>rejected reports</td>
                                        {/* State whether the user is banned */}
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
                  {selectedUser && (
                    {/* display user panal + banUserForm
                    close the BanUserForm if the close panal button is
                    prl
                    */}
                  )}
                        <UserPanal
                            banUser={banUser}
                            toggleBanUser={toggleBanUser}
                            setSelectedUser={setSelectedUser}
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
