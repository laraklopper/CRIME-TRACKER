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
- mode 'public' (Alerts.js): read-only. Anonymous alerts show "Anonymous"
  (the server also removes reportedBy from anonymous alerts for non-admin users)*/
export default function AlertPanal({
    alert,
    mode = 'public',
    busy = false,// true while a verify/delete request is running
    onClose,
    onVerify,
    onDelete
}) {
    if (!alert) return null// Nothing selected: hide the panal

    const isAdmin = mode === 'admin'
    const reporter = alert.reportedBy?.username || (alert.isAnonymous ? 'Anonymous' : 'Unknown')
    const [longitude, latitude] = alert.location?.coordinates || []

  return (
      <div id='alertPanal'>
        <Row id='adminAlertHeadRow'>
            <Col id='adminAlertHeadCol'>
            <Stack direction="horizontal" gap={3} id='alertHeadStack'>
                <div className="p-2">
                    <span className='alertHeadSpan'>
                        <h5>REPORTED BY:</h5>
                        <h5>{reporter}</h5>
                        {/* IF THE REPORT IS ANONYMOUS AND THE VERIFIED
                        REPORT IS VIEWED BY A NON ADMIN USER SHOW ANONYMOUS*/}
                        {/* <h5><i>ANONYMOUS</i></h5> */}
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
      {/* only display if the alert is verified */}
      <div className="p-2">
        <span className='detailSpan'>
            <label className='detailLabel'>CONFIRM:</label>
            <input
                type='checkbox'
                // name=''
                // value={}
                // ARIA ATTRIBUTES
            />
        </span>
      </div>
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
      <Row id='alertFootRow'>
        <Col id='alertFootCol'>
            <Stack direction="horizontal" gap={3} id='alertFootStack'>
                <div className="p-2"></div>
                <div className="p-2 ms-auto">Second item</div>
                {/* display if verified and user is admin */}
                {isAdmin && (
                    <div className="p-2">
                        <Button
                        variant='danger'
                        id='deleteAlertBtn'
                        >
                        <Trash/> DELETE
                        </Button>
                    </div>
                )}
                
            </Stack>

        </Col>
      </Row>
      {/* VERIFY / DELETE are only shown to admins on ManageAlerts.js */}
      {isAdmin && (
      <Row id='adminAlertFootRow'>
        <Col id='adminAlertFootCol'>
            <Stack direction="horizontal" gap={3} id='adminAlertFootStack'>
      <div className="p-2 me-auto"/>
      {alert.alertVerification?.status === 'pending' && (
      <div className="p-2">
        <Button
        variant='success'
        id='verifyAlertBtn'
        type='button'
        disabled={busy}
        onClick={() => onVerify?.(alert._id)}
        >
           <ListCheck aria-hidden='true' focusable='false'/> VERIFY
        </Button>
      </div>
      )}
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='deleteAlertBtn'
        type='button'
        disabled={busy}
        onClick={() => onDelete?.(alert._id)}
        >
            <Trash aria-hidden='true' focusable='false'/> DELETE
        </Button>
      </div>
    </Stack>
        </Col>
      </Row>
      )}
      </div>
  )
}
