import React from 'react'
import '../css/componentCSS/Details.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { PenOff, ShieldCheck, X } from 'lucide-react';
import { dateDisplay } from '../util/dateUtil';

/*Detail panal for a single user. Used by UsersList.js (admin only).
user is the full profile from GET /users/fetchUser/:id. Users consent to admin
users seeing these details at registration (adminDataConsent).
- BAN USER toggles BanUserForm.js (rendered by UsersList.js)
- LIFT BAN (shown instead when the user is banned) calls onUnban*/
export default function UserPanal({
  user,
  index,// Row number in the users table
  busy = false,// true while a ban/unban request is running
  banUser,
  toggleBanUser,
  onClose,
  onUnban
}) {
  if (!user) return null// Nothing selected: hide the panal

  const show = (value) => value || '-'
  const banned = user.isCurrentlyBanned === true
  const ban = user.ban || {}

  return (
    <div id='userPanal' role='group' aria-label={`Details for user ${user.username}`}>
        <Row id='userHeadRow'>
            <Col id='userHeadCol'>
                <Stack direction="horizontal" gap={3} id='userHeadStack'>
      <div className="p-2">
        <span className='dataHeadSpan'>
            <h5>#{index}</h5>
            <h5>@{user.username}</h5>
        </span>
      </div>
      <div className="p-2 ms-auto"/>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='warning'
        id='closePanalBtn'
        type='button'
        onClick={onClose}
        >
        <X aria-hidden='true' focusable='false'/> CLOSE
        </Button>
      </div>
    </Stack>
            </Col>
        </Row>
        <Row id='userBodyRow'>
            <Col xs={6} id='userBodyCol1'>
                    <Stack gap={3} id='userBodyStack1'>
      <div className="p-2">
      {/* USERNAME */}
        <span className='dataSpan'>
            <p className='detailLabel'>USERNAME:</p>
            <p className='detailValue'>{user.username}</p>
        </span>
      </div>
      <div className="p-2" id='userContactBlock'>
      {/* CONTACT DETAILS */}
       <p className='nestedDetailLabel'>CONTACT DETAILS:</p>
       <div className='detailsGroup'>
       <span className='dataSpan'>
            <p className='detailLabel'>EMAIL:</p>
            <p className='detailValue'>{show(user.contactDetails?.email)}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>CONTACT NUMBER:</p>
            <p className='detailValue'>{show(user.contactDetails?.contactNumber)}</p>
        </span>
       </div>
      </div>
      <div className="p-2" id='userAddressBlock'>
      <p className='nestedDetailLabel'>ADDRESS:</p>
        <div className='detailsGroup'>
       <span className='dataSpan'>
            <p className='detailLabel'>STREET ADDRESS:</p>
            <p className='detailValue'>{show(user.address?.streetAddress)}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>ADDRESS LINE 2:</p>
            <p className='detailValue'>{show(user.address?.line2)}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>CITY/TOWN:</p>
            <p className='detailValue'>{show(user.address?.city)}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>PROVINCE:</p>
            <p className='detailValue'>{show(user.address?.province)}</p>
        </span>
       </div>
      </div>
       <div className="p-2" id='verifiedAlertsBlock'>
       <p className='nestedDetailLabel'>REPORTS/ALERTS:</p>
       <div className='detailsGroup'>
 <span className='dataSpan'>
            <p className='detailLabel'>VERIFIED:</p>
            <p className='detailValue'>{user.verifiedAlerts ?? 0}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>REJECTED:</p>
            <p className='detailValue'>{user.rejectedAlerts ?? 0}</p>
        </span>
       </div>
      </div>
    </Stack>

            </Col>
        <Col xs={6} id='userBodyCol2'>
         <Stack gap={3} id='userBodyStack2'>
      <div className="p-2" id='userFullNameBlock'>
        <p className='nestedDetailLabel'>FULL NAME:</p>
        <div className='detailsGroup'>
             <span className='dataSpan'>
            <p className='detailLabel'>FIRST NAME:</p>
            <p className='detailValue'>{show(user.fullName?.firstName)}</p>
        </span>
        <span className='dataSpan'>
            <p className='detailLabel'>LAST NAME:</p>
            <p className='detailValue'>{show(user.fullName?.lastName)}</p>
        </span>
        </div>
      </div>
      <div className="p-2">
         <span className='dataSpan'>
            <p className='detailLabel'>RESIDENTIAL STATUS:</p>
            <p className='detailValue'>{show(user.residentialStatus)}</p>
        </span>
      </div>
      <div className="p-2">
         <span className='dataSpan'>
            <p className='detailLabel'>REPUTATION:</p>
            <p className='detailValue'>{user.reputation ?? 0}</p>
        </span>
      </div>
      {/* Ban details are only shown while the ban is in effect */}
      {banned && (
      <div className="p-2">
        <p className='nestedDetailLabel'>BAN:</p>
        <div className='detailsGroup'>
          <span className='dataSpan'>
            <p className='detailLabel'>REASON:</p>
            <p className='detailValue'>{show(ban.reason)}</p>
          </span>
          <span className='dataSpan'>
            <p className='detailLabel'>BANNED BY:</p>
            <p className='detailValue'>{show(ban.bannedBy?.username)}</p>
          </span>
          <span className='dataSpan'>
            <p className='detailLabel'>BANNED AT:</p>
            <p className='detailValue'>{ban.bannedAt ? dateDisplay(ban.bannedAt) : '-'}</p>
          </span>
          <span className='dataSpan'>
            <p className='detailLabel'>BANNED UNTIL:</p>
            <p className='detailValue'>{ban.until ? dateDisplay(ban.until) : 'PERMANENT'}</p>
          </span>
        </div>
      </div>
      )}
    </Stack>

        </Col>
        </Row>
        <Row id='userFootRow'>
            <Col id='userFootCol'>
 <Stack direction="horizontal" gap={3} id='userFootStack'>
      <div className="p-2">
        <h5>DATE ADDED: {user.createdAt ? dateDisplay(user.createdAt) : '-'}</h5>
      </div>
      <div className="p-2 ms-auto">
        <span className='bannedStatus' role='status'>
          {banned
            ? `BANNED${ban.until ? ` UNTIL ${dateDisplay(ban.until)}` : ''}`
            : 'ACTIVE'}
        </span>
      </div>
      <div className="vr" />
      <div className="p-2">
        {banned ? (
        <Button
        variant='success'
        id='toggleBanUserFormBtn'
        type='button'
        disabled={busy}
        onClick={onUnban}
        aria-label={`Lift the ban on ${user.username}`}
        >
          <ShieldCheck aria-hidden='true' focusable='false'/> LIFT BAN
        </Button>
        ) : (
        <Button
        variant='danger'
        id='toggleBanUserFormBtn'
        type='button'
        disabled={busy}
        onClick={toggleBanUser}
        aria-label={banUser ? 'Hide Form' : 'Ban User'}
        aria-pressed={banUser}
        aria-expanded={banUser}
        >
        {banUser ? (
          <>
            <X aria-hidden='true' focusable='false'/>HIDE FORM
          </>
        ):(
          <>
          <PenOff aria-hidden='true' focusable='false'/>  BAN USER
          </>
        )}
        </Button>
        )}
      </div>
    </Stack>
            </Col>
        </Row>
    </div>
  )
}
