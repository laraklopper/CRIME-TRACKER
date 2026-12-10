import React from 'react'
import '../css/componentCSS/Details.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { ListCheck, Trash, X } from 'lucide-react';
import { dateDisplay } from '../util/dateUtil';
import { API_URL } from '../util/alertUtil';

/*Detail panal for a single alert. Used by AlertVerification.js on both pages:
- mode 'admin'  (ManageAlerts.js): shows the real reporter and the VERIFY / DELETE buttons
- mode 'public' (Alerts.js): verified alerts. Anonymous alerts show "Anonymous"
  (the server also removes reportedBy from anonymous alerts for non-admin users).
  Users can CONFIRM a verified alert, and admin users (userIsAdmin) can DELETE it*/
export default function AlertPanal({
    alert,
    mode = 'public',
    userIsAdmin = false,// true if the logged in user is an admin (allows DELETE on verified alerts)
    busy = false,// true while a verify/delete/confirm request is running
    onClose,
    onVerify,
    onDelete,
    setError,
    onConfirm,// (id) => void. PATCH /alerts/confirm/:id. The CONFIRM checkbox is disabled if not passed
    onUnconfirm// (id) => void. PATCH /alerts/unconfirm/:id. Unticking is blocked if not passed
}) {
    if (!alert) return null// Nothing selected: hide the panal

    const isAdmin = mode === 'admin'
    const isVerified = alert.alertVerification?.status === 'verified'
    const isPending = alert.alertVerification?.status === 'pending'
    // Admins can delete on ManageAlerts.js (pending) and on Alerts.js (verified)
    const canDelete = Boolean(onDelete) && (isAdmin || (isVerified && userIsAdmin))
    const canVerify = Boolean(onVerify) && isAdmin && isPending
    // The server removes reportedBy from anonymous alerts for non-admin users, so fall back to Anonymous
    const showAnonymous = !alert.reportedBy?.username && alert.isAnonymous
    const reporter = alert.reportedBy?.username || (alert.isAnonymous ? 'Anonymous' : 'Unknown')
    const [longitude, latitude] = alert.location?.coordinates || []
    const confirmCount = alert.confirmationCount || 0
    const confirmed = alert.confirmedByMe === true// Set by the server for the logged in user
    const canConfirm = Boolean(onConfirm) && !confirmed && !alert.isOwnAlert// Reporters cannot confirm their own alert
    const canUnconfirm = Boolean(onUnconfirm) && confirmed
    // Tick: confirm. Untick: remove the user's confirmation
    const toggleConfirm = (e) => {
        if (e.target.checked && canConfirm) onConfirm(alert._id)
        else if (!e.target.checked && canUnconfirm) onUnconfirm(alert._id)
    }

 
  return (
      <div id='alertPanal'>
        <Row id='adminAlertHeadRow'>
            <Col id='adminAlertHeadCol'>
            <Stack direction="horizontal" gap={3} id='alertHeadStack'>
                <div className="p-2">
                    <span className='alertHeadSpan'>
                        <h5>REPORTED BY:</h5>
                        {/* Anonymous alerts viewed by non-admin users show ANONYMOUS */}
                        {showAnonymous
                            ? <h5><i>ANONYMOUS</i></h5>
                            : <h5>{reporter}</h5>}
                    </span>
                </div>
                <div className="p-2 ms-auto">
                    <span className='alertHeadSpan'>
                        <h5>DATE:</h5>
                        <h5>{dateDisplay(alert.createdAt)}</h5>
                    </span>
                </div>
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
         <Row id='adminAlertBodyRow'>
        <Col xs={6} id='adminAlertBodyCol1'>
             <Stack gap={3} id='adminAlertBodyStack1'>
      <div className="p-2">
        <span className='detailSpan'>
            <p className='detailLabel'>TITLE:</p>
            <p className='detailValue'>{alert.title}</p>
        </span>
      </div>
      <div className='p-2'>
        <span className='detailSpan'>
            <p className='detailLabel'>CATEGORY:</p>
            <p className='detailValue'>{alert.category?.name || '-'}</p>
        </span>
      </div>
      <div className="p-2">
         <span className='detailSpan'>
            <p className='detailLabel'>INCIDENT DATE:</p>
            <p className='detailValue'>{dateDisplay(alert.alertDate)}</p>
        </span>
      </div>
       <div className="p-2">
<span className='detailSpan'>
    <p className='detailLabel'>CITY/TOWN:</p>
    <p className='detailValue'></p>
</span>
      </div>
      <div className="p-2">
         <span className='detailSpan'>
            <p className='detailLabel'>LOCATION:</p>
            <p className='detailValue'>
                {latitude !== undefined ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` : '-'}
            </p>
        </span>
      </div>
     
      {isAdmin && (
      <div className="p-2">
      <span className='detailSpan'>
      {/* Only admins need to know if the alert will be shown as anonymous to other users */}
        <p className='detailLabel'>LISTED ANONYMOUS:</p>
        <p className='detailValue'>{alert.isAnonymous ? 'YES' : 'NO'}</p>
      </span>
      </div>
      )}
    </Stack>
        </Col>
        <Col xs={6} id='adminAlertBodyCol2'>
                 <Stack gap={3} id='adminAlertBodyStack2'>
      <div className="p-2">
         <span className='detailSpan'>
            <p className='detailLabel'>DESCRIPTION:</p>
            <p className='detailValue'>{alert.description}</p>
        </span>
      </div>
      <div className='p-2'>
        <span className='detailSpan'>
            <p className='detailLabel'>SEVERITY:</p>
            <p className='detailValue'>{alert.severity?.toUpperCase()}</p>
        </span>
      </div>
      <div className="p-2">
         <span className='detailSpan'>
            <p className='detailLabel'>ADDRESS:</p>
            <p className='detailValue'>{alert.address || '-'}</p>
        </span>
      </div>
      <div className="p-2">
        <span className='detailSpan'>
            <p className='detailLabel'>ZONE:</p>
            <p className='detailValue'></p>
        </span>
      </div>
      {/* Only verified alerts can be confirmed by users */}
      {isVerified && (
      <div className="p-2">
        <span className='detailSpan'>
            <label className='detailLabel' htmlFor={`confirmAlert-${alert._id}`}>CONFIRM:</label>
            <input
                type='checkbox'
                id={`confirmAlert-${alert._id}`}
                name='confirmAlert'
                value={alert._id}
                checked={confirmed}
                disabled={!(canConfirm || canUnconfirm) || busy}// One confirmation per user
                onChange={toggleConfirm}
                // ARIA ATTRIBUTES:
                aria-label={alert.isOwnAlert
                    ? `You reported the alert ${alert.title} and cannot confirm it`
                    : confirmed
                        ? `Remove your confirmation of the alert ${alert.title}`
                        : `Confirm you also witnessed the alert ${alert.title}`}
                aria-describedby={`confirmCount-${alert._id}`}
            />
            <p className='detailValue' id={`confirmCount-${alert._id}`}>
                {confirmCount} {confirmCount === 1 ? 'CONFIRMATION' : 'CONFIRMATIONS'}
            </p>
        </span>
      </div>
      )}
      {alert.media?.length > 0 && (
      <div className="p-2">
        <p className='detailLabel'>PHOTOS:</p>
        <Stack direction='horizontal' gap={2} className='flex-wrap'>
            {alert.media.map((m, i) => (
                <a key={m.url} href={`${API_URL}${m.url}`} target='_blank' rel='noreferrer'>
                    <img
                    src={`${API_URL}${m.url}`}
                    alt={`Evidence ${i + 1} of ${alert.media.length} for ${alert.title}`}
                    style={{ width: 80, height: 80, objectFit: 'cover' }}
                    />
                </a>
            ))}
        </Stack>
      </div>
      )}
    </Stack>
        </Col>
      </Row>
      {/* VERIFY: admins, pending alerts (ManageAlerts.js)
          DELETE: admins, pending alerts (ManageAlerts.js) and verified alerts (Alerts.js) */}
      {(canVerify || canDelete) && (
      <Row id='alertFootRow'>
        <Col id='alertFootCol'>
            <Stack direction="horizontal" gap={3} id='alertFootStack'>
      <div className="p-2 me-auto"/>
      {canVerify && (
      <div className="p-2">
        <Button
        variant='success'
        id='verifyAlertBtn'
        type='button'
        disabled={busy}
        onClick={() => onVerify(alert._id)}
        >
           <ListCheck aria-hidden='true' focusable='false'/> VERIFY
        </Button>
      </div>
      )}
      {canVerify && canDelete && <div className="vr" />}
      {canDelete && (
      <div className="p-2">
        <Button
        variant='danger'
        id='deleteAlertBtn'
        type='button'
        disabled={busy}
        onClick={() => onDelete(alert._id)}
        >
            <Trash aria-hidden='true' focusable='false'/> DELETE
        </Button>
      </div>
      )}
    </Stack>
        </Col>
      </Row>
      )}
      </div>
  )
}
