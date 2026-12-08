//UsersList.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useEffect, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/Tables.css';
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOM COMPONENTS
import UserPanal from './UserPanal';
import BanUserForm from './BanUserForm';
// IMPORT UTILITY FUNCTIONS
import { alertRequest as apiRequest } from '../util/alertUtil';

/*Admin only list of all users (Users.js / MANAGE USERS page).
- GET /users/fetchUsers fills the table
- VIEW opens UserPanal.js with the full profile from GET /users/fetchUser/:id
- BAN USER (in the panal) opens BanUserForm.js, which sends PATCH /users/ban/:id
- LIFT BAN (in the panal) sends PATCH /users/unban/:id
Admin users (and the logged in user) cannot be viewed or banned, so their VIEW button is disabled*/
export default function UsersList(
    {//PROPS PASSED FROM PARENT COMPONENT(Users.js)
    currentUser,
    setError
}) {
     // ==========STATE VARIABLES===================
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [busy, setBusy] = useState(false)// true while a view/ban/unban request is running
    const [banUser, setBanUser] = useState(false)// Show/hide BanUserForm
    const [selectedUser, setSelectedUser] = useState(null)// User shown in the panal
    const [selectedIndex, setSelectedIndex] = useState(null)// Row number of the selected user

    //Function to toggle the BanUserForm
    const toggleBanUser = () => setBanUser((prev) => !prev)

    // Closing the panal also closes the ban form
    const closePanal = useCallback(() => {
        setSelectedUser(null)
        setSelectedIndex(null)
        setBanUser(false)
    }, [])

    // GET /users/fetchUsers
    const loadUsers = useCallback(async (signal) => {
        setLoading(true)
        try {
            const data = await apiRequest('/users/fetchUsers', { signal })
            setUsers(data.users || [])
        } catch (error) {
            if (error.name === 'AbortError') return
            setError?.(error.message)
            console.error('[ERROR: UsersList.js, loadUsers]', error.message)
        } finally {
            if (!signal?.aborted) setLoading(false)
        }
    }, [setError])

    useEffect(() => {
        const controller = new AbortController()
        loadUsers(controller.signal)
        return () => controller.abort()
    }, [loadUsers])

    // GET /users/fetchUser/:id. Returns the user or null
    const fetchUser = useCallback(async (id) => {
        const data = await apiRequest(`/users/fetchUser/${id}`)
        return data.user || null
    }, [])

    const viewUser = useCallback(async (id, index) => {
        setError?.(null)
        setBusy(true)
        try {
            const user = await fetchUser(id)
            setSelectedUser(user)
            setSelectedIndex(index)
            setBanUser(false)
        } catch (error) {
            setError?.(error.message)
            console.error('[ERROR: UsersList.js, viewUser]', error.message)
        } finally {
            setBusy(false)
        }
    }, [fetchUser, setError])

    // Reload the list and the open panal after a ban/unban
    const refresh = useCallback(async (id) => {
        await loadUsers()
        try {
            setSelectedUser(await fetchUser(id))
        } catch (error) {
            closePanal()
        }
    }, [closePanal, fetchUser, loadUsers])

    // PATCH /users/ban/:id with { reason, until }. Returns true if the user was banned
    const submitUserBan = useCallback(async ({ reason, until }) => {
        if (!selectedUser) return false
        setError?.(null)
        setBusy(true)
        try {
            const data = await apiRequest(`/users/ban/${selectedUser._id}`, {
                method: 'PATCH',
                body: { reason, until }
            })
            alert(data.message || 'User banned.')
            setBanUser(false)
            await refresh(selectedUser._id)
            return true
        } catch (error) {
            setError?.(error.message)
            alert(error.message)
            console.error('[ERROR: UsersList.js, submitUserBan]', error.message)
            return false
        } finally {
            setBusy(false)
        }
    }, [refresh, selectedUser, setError])

    // PATCH /users/unban/:id after a confirm
    const unbanUser = useCallback(async () => {
        if (!selectedUser) return
        if (!window.confirm(`Lift the ban on @${selectedUser.username}?`)) return
        setError?.(null)
        setBusy(true)
        try {
            const data = await apiRequest(`/users/unban/${selectedUser._id}`, { method: 'PATCH' })
            alert(data.message || 'Ban lifted.')
            await refresh(selectedUser._id)
        } catch (error) {
            setError?.(error.message)
            alert(error.message)
            console.error('[ERROR: UsersList.js, unbanUser]', error.message)
        } finally {
            setBusy(false)
        }
    }, [refresh, selectedUser, setError])

    const currentUserId = currentUser?._id || currentUser?.id
//================JSX RENDERING================
  return (
    <div id='usersList'>
          <Row id='userListRow'>
          <Col id='userListCol1'/>
                    <Col id='userListCol' md={10}>
                        <div id='usersTableWrapper'>
                            <table id='usersTable' aria-busy={loading}>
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
                                        <th><span className='visually-hidden'>VIEW USER</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading && users.length === 0 && (
                                        <tr><td colSpan={9}>Loading users...</td></tr>
                                    )}
                                    {!loading && users.length === 0 && (
                                        <tr><td colSpan={9}>No users found.</td></tr>
                                    )}
                                    {users.map((user, i) => {
                                        const isSelf = user._id === currentUserId
                                        // Admin users (and yourself) cannot be viewed/banned from this list
                                        const viewDisabled = user.admin || isSelf || busy
                                        return (
                                    <tr key={user._id} aria-selected={selectedUser?._id === user._id}>
                                        <td>{i + 1}</td>
                                        <td>{user.username}</td>
                                        <td>{user.email}</td>
                                        <td>{user.admin ? 'YES' : 'NO'}</td>
                                        <td>{user.reputation}</td>
                                        <td>{user.verifiedAlerts}</td>
                                        <td>{user.rejectedAlerts}</td>
                                        <td>{user.isCurrentlyBanned ? 'YES' : 'NO'}</td>
                                        <td><div className='btnDiv'>
                                        <Button
                                        variant='light'
                                        className='viewBtn'
                                        id='viewPanalBtn'
                                        type='button'
                                        disabled={viewDisabled}
                                        onClick={() => viewUser(user._id, i + 1)}
                                        // ARIA ATTRIBUTES
                                        aria-label={user.admin
                                            ? `${user.username} is an admin user and cannot be viewed`
                                            : `View user ${user.username}`}
                                        aria-disabled={viewDisabled}
                                         >VIEW</Button>
                                        </div></td>
                                    </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Col>
                    <Col id='userListCol2'/>
                  </Row>
                  {selectedUser && (
                  <div id='selectedUserPanal'>
                        <UserPanal
                            user={selectedUser}
                            index={selectedIndex}
                            busy={busy}
                            banUser={banUser}
                            toggleBanUser={toggleBanUser}
                            onClose={closePanal}
                            onUnban={unbanUser}
                        />
                        {banUser && !selectedUser.isCurrentlyBanned && (
                            <div id='banUserPanal'>
                                  <Row id='banUserRow'>
        <Col id='banUserCol1'/>
        <Col xs={6} id='banUserCol2'>
            <div id='banUserBlock'>
                            <BanUserForm
                                currentUser={currentUser}
                                user={selectedUser}
                                busy={busy}
                                submitUserBan={submitUserBan}
                            />

            </div>
        </Col>
        <Col id='banUserCol3'/>
      </Row>
                            </div>
                        )}
                  </div>
                  )}

    </div>
  )
}
