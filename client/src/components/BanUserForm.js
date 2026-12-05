import React, { useState } from 'react'
import '../css/componentCSS/AdminForms.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, RotateCcw } from 'lucide-react';
import { todayISO } from '../util/alertUtil';

const DEFAULT_BAN_DAYS = 14;// Must match DEFAULT_BAN_DAYS in server/routes/userRoutes.js
const MAX_BAN_REASON = 300;// Must match ban.reason maxlength in server/models/userSchema.js

// Today + days as YYYY-MM-DD in local time
const addDaysISO = (days) => {
  const date = new Date(`${todayISO()}T00:00:00`);
  date.setDate(date.getDate() + days);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

const newBanData = () => ({ reason: '', until: addDaysISO(DEFAULT_BAN_DAYS) })

/*Admin only form to ban the user open in UserPanal.js (rendered by UsersList.js).
submitUserBan({ reason, until }) sends PATCH /users/ban/:id and returns true on success.
BANNED AT and BANNED BY are display only: the server records them*/
export default function BanUserForm({
  currentUser,
  user,// User being banned
  busy = false,
  submitUserBan
}) {
  const [banData, setBanData] = useState(newBanData)

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setBanData((prev) => ({ ...prev, [name]: value }))
  }

  const clearForm = () => setBanData(newBanData())

  const handleSubmit = async (event) => {
    event.preventDefault()
    const reason = banData.reason.trim()
    if (!reason) {
      alert('A reason for the ban is required.')
      return
    }
    if (!banData.until || banData.until <= todayISO()) {
      alert('The BANNED UNTIL date must be in the future.')
      return
    }
    if (!window.confirm(`Ban @${user?.username} until ${banData.until}?`)) return
    const banned = await submitUserBan({ reason, until: banData.until })
    if (banned) clearForm()
  }

  return (
    <form id='banUserForm'
    onSubmit={handleSubmit}
    aria-labelledby='formTitle'
    aria-busy={busy}
    >
    <p className='visually-hidden' id='formTitle'>Admin only ban user form</p>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>BAN USER: @{user?.username}</h3>
        </div>
        <div id='banUserFormInput'>
             <Stack gap={3} id='banUserStack1'>
      <div className="p-2">
        {/* Reason */}
        <label className='banUserLabel' htmlFor='banReason'>REASON:</label>
        <div className='formInputDiv'>
          <textarea
            id='banReason'
            className='inputText'
            required
            rows={3}
            maxLength={MAX_BAN_REASON}
            name='reason'
            value={banData.reason}
            onChange={handleInputChange}
            // ARIA ATTRIBUTES:
            aria-required='true'
          />
          <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      <div className="p-2" id='banDatesBlock'>
        {/* Date */}
        <p className='banUserLabel'>DATE:</p>
        <div className='banDateInputDiv'>
          <label className='banUserLabel' htmlFor='bannedAt'>BANNED AT:</label>
          <div className='formInputDiv'>
          <input
          id='bannedAt'
          className='input'
          readOnly
          type='date'
          value={todayISO()}
            // ARIA ATTRIBUTES:
            aria-readonly='true'
          />
          </div>
        </div>
        <div className='banDateInputDiv'>
          <label className='banUserLabel' htmlFor='bannedUntil'>BANNED UNTIL:</label>
          <div className='formInputDiv'>
 <input
            id='bannedUntil'
            className='input'
            type='date'
            required
            min={addDaysISO(1)}
            name='until'
            value={banData.until}
            onChange={handleInputChange}
            // ARIA ATTRIBUTES
            aria-required='true'
          />
           <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
          </div>
        </div>
      </div>
      <div className="p-2" id='banByBlock'>
         <label className='banUserLabel' htmlFor='bannedBy'>BANNED BY:</label>
         <div>
          <input
            id='bannedBy'
            className='input'
            readOnly
            value={currentUser?.username || ''}
            aria-readonly='true'
          />
         </div>
      </div>
    </Stack>
        </div>
         <Stack gap={3} id='banUserStack2'>
      <div className="p-2" id='banUserBtnBlock1'>
        <Button
        variant='warning'
        id='banUserBtn'
        type='submit'
        disabled={busy}
        // ARIA ATTRIBUTES:
        aria-label='Ban User button'
        aria-disabled={busy}
        >
          BAN USER
        </Button>
      </div>
      <div className="p-2" id='banUserBtnBlock2'>
        <Button
        variant='danger'
        id='clearFormBtn'
        type='button'
        onClick={clearForm}
        disabled={busy}
        // ARIA ATTRIBUTES:
        aria-label='Clear form button'
        aria-disabled={busy}
        >
        <RotateCcw aria-hidden='true' focusable='false'/>CLEAR
        </Button>
      </div>
    </Stack>
    </form>
  )
}
