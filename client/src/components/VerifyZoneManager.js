import React, { useCallback, useState } from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { alertRequest } from '../util/alertUtil';
/*Notification for user to verify/consent to being a zone manager.
Rendered by Notifications.js for each zone from GET /zones/managerRequests.
- ACCEPT: PATCH /zones/acceptManager/:id (the consent checkbox must be ticked)
- REJECT: PATCH /zones/rejectManager/:id
onAnswered is called after either request succeeds so the parent can reload the requests*/
export default function VerifyZoneManager({
    zone,
    onAnswered,
    setError,
}) {
    const [consent, setConsent] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const zoneLabel = zone?.zoneDetails?.city
        ? `${zone.zoneName} (${zone.zoneDetails.city})`
        : zone?.zoneName || ''

    // Send the accept/reject request for this zone
    const answerRequest = useCallback(async (action) => {
        if (!zone?._id) return
        setSubmitting(true)
        try {
            const data = await alertRequest(`/zones/${action}Manager/${zone._id}`, { method: 'PATCH' })
            console.log(`[SUCCESS: VerifyZoneManager.js] PATCH /zones/${action}Manager/${zone._id}`)
            setError?.(null)
            alert(data.message || 'Zone manager request updated.')
            onAnswered?.(zone._id)
        } catch (error) {
            console.error(`[ERROR: VerifyZoneManager.js] PATCH /zones/${action}Manager:`, error.message)
            setError?.(error.message)
            alert(error.message)
        } finally {
            setSubmitting(false)
        }
    }, [zone, onAnswered, setError])

    const rejectVerification = () => {
        if (submitting) return
        const reject = window.confirm(// Ask the user to confirm before rejecting
            `Are you sure you want to reject being the zone manager for ${zoneLabel}?`
        );
        if (!reject) return
        answerRequest('reject')
    }

    const handleSubmit = (event) => {
        event.preventDefault()
        if (submitting || !consent) return
        const accept = window.confirm(
            `Are you sure you want to register as zone manager for ${zoneLabel}?`
        )
        if (!accept) return
        answerRequest('accept')
    }

    if (!zone) return null
    const acceptDisabled = !consent || submitting
  return (
    <form id='verifyManagerForm' onSubmit={handleSubmit}
    aria-labelledby='verifyManagerLabel'
    aria-busy={submitting}
    >
  <Stack direction="horizontal" gap={3} id='verifyManagerStack'>
      <div className="p-2">
        <div className='formInputDiv'>
             <label className='formLabel' htmlFor='verifyManagerConsent' id='verifyManagerLabel'>
                REGISTER AS ZONE {zoneLabel.toUpperCase()} MANAGER
             </label>
        <input
            type='checkbox'
            id='verifyManagerConsent'
            name='consent'
            checked={consent}
            disabled={submitting}
            onChange={(e) => setConsent(e.target.checked)}
            aria-describedby='verifyManagerInfo'
        />
        </div>
        <p className='infoText' id='verifyManagerInfo'>
          {zone.addedBy?.username ? `Requested by ${zone.addedBy.username}. ` : ''}
          Tick the box to accept.
        </p>
      </div>
      <div className="p-2 ms-auto">
        <Button
        variant='light'
        id='verifyManagerBtn'
        type='submit'
        disabled={acceptDisabled}
        // ARIA ATTRIBUTES:
        aria-label={submitting ? 'Submitting' : `Accept zone manager request for ${zoneLabel}`}
        aria-disabled={acceptDisabled}
        >
          {submitting ? 'SAVING...' : 'ACCEPT'}
        </Button>
      </div>
      <div className="vr" style={{width: '1.5px'}}/>
      <div className="p-2">
         <Button
        variant='warning'
        id='clearFormBtn'
        type='button'
        onClick={rejectVerification}
        disabled={submitting}
        // ARIA ATTRIBUTES:
        aria-label={`Reject zone manager request for ${zoneLabel}`}
        aria-disabled={submitting}
        >
            REJECT
        </Button>
      </div>
    </Stack>
    </form>
  )
}
