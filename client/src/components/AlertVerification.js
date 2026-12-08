// AlertVerification.js
// IMPORT REQUIRED MODULES AND PACKAGES
import React, { useEffect, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/Tables.css'
import '../css/componentCSS/Details.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOM COMPONENTS
import AlertPanal from './AlertPanal';
import AlertsMsg from './AlertsMsg';
import FilterAlerts from './FilterAlerts';
// IMPORT ICONS FROM LUCIDE-REACT
import { ArrowDownAZ, ChevronLeft, ChevronRight } from 'lucide-react';
//IMPORT UTILITY FUNCTIONS
import { PAGE_SIZES } from '../util/alertUtil';
import { dateDisplay } from '../util/dateUtil';


/*Paginated alerts table + detail panal. The page fetches the alerts and passes them in:
- ManageAlerts.js: mode 'admin', unverified alerts, onVerify/onDelete
- Alerts.js: mode 'public', verified alerts (admins also get onDelete)*/
export default function AlertVerification({
    alerts = [],
    mode = 'public',// 'admin' | 'public'
    title = 'ALERTS',
    loading = false,
    currentUser,
    page = 1,
    totalPages = 1,
    total = 0,
    pageSize = PAGE_SIZES[0],
    onPageChange,// (newPage) => void
    onPageSizeChange,// (newSize) => void
    filters,// { category, severity } currently applied (useAlertList.js)
    onFilterChange,// (filters) => void, from FilterAlerts.js
    userIsAdmin = false,// true if the logged in user is an admin (DELETE on verified alerts)
    onVerify,// async (id) => boolean, admin only
    onDelete,// async (id) => boolean, admin only
    onConfirm,// async (id) => boolean, users confirming a verified alert
    onUnconfirm// async (id) => boolean, users removing their confirmation
}) {
    const [selectedId, setSelectedId] = useState(null)// Id of the row the panal is open for
    const [filter, setFilter] = useState(false)
    const [busy, setBusy] = useState(false)// true while verify/delete is running
    const selectedAlert = alerts.find((alrt) => alrt._id === selectedId) || null
    const isAdmin = mode === 'admin'
    // The public list (Alerts.js) only holds verified alerts, so confirmation columns only show there
    const isVerifiedList = !isAdmin
    // # / TITLE / CATEGORY / SEVERITY / DATE / VIEW, + REPORTED BY (admin), + CONFIRMATIONS / CONFIRMED BY YOU (verified)
    const colCount = 6 + (isAdmin ? 1 : 0) + (isVerifiedList ? 2 : 0)
    const isVerified = (alrt) => alrt.alertVerification?.status === 'verified'

    // Confirmation status for the logged in user (confirmedByMe / isOwnAlert come from toPublicJSON)
    const confirmationStatus = (alrt) => {
        if (!isVerified(alrt)) return '-'
        if (alrt.isOwnAlert) return 'YOUR ALERT'
        return alrt.confirmedByMe ? 'YES' : 'NO'
    }

    const toggleFilter = () => setFilter((prev) => !prev)
    // Close the panal if the selected alert is no longer in the list (verified, deleted or page changed)
    useEffect(() => {
        if (selectedId && !alerts.some((alrt) => alrt._id === selectedId)) setSelectedId(null)
    }, [alerts, selectedId])

    // Run verify/delete/confirm, then close the panal if it worked (confirm keeps it open)
    const runAction = async (action, id, closeOnSuccess = true) => {
        if (!action) return
        setBusy(true)
        try {
            const ok = await action(id)
            if (ok && closeOnSuccess) setSelectedId(null)
        } finally {
            setBusy(false)
        }
    }
    
    // Row class for the alertVerifyTable: background colour is based on the severity (see Tables.css)
    const rowClass = (alrt) => [
        alrt.severity ? `severity-${alrt.severity}` : null,
        alrt._id === selectedId ? 'selectedRow' : null
    ].filter(Boolean).join(' ') || undefined

  return (
    <div id='alertsList'>
    <div id='filterAlertsPanal' role='region'>
             <Row id='toggleFilterRow'>
             <Col id='toggleFilterCol1'/>
        <Col id='toggleFilterCol2' xs={12} md={10}>
                <Stack direction="horizontal" gap={3} id='toggleFilterStack'>
      <div className="p-2">
        <h4 className='filterListHeading'>ALERTS:</h4>
      </div>
      <div className="p-2 ms-auto"></div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='light'
        id='toggleFilterBtn'
        onClick={toggleFilter}
        // ARIA ATTRIBUTES
        aria-label={filter ? 'Hide Filter': 'Show filter'}
        aria-pressed={filter}
        aria-expanded={filter}
        aria-controls='filterPanal'
        >
            {filter ? 'EXIT' : <> FILTERS <ArrowDownAZ size={16} fontWeight={700} aria-hidden='true' focusable='false'/></>}
        </Button>
      </div>
    </Stack>
        </Col>
        <Col id='toggleFilterCol3'/>
      </Row>
      {filter && (
        <div id='filterPanal'>
            <Row id='filterRow'>
            <Col id='filterCol1'/>
                <Col id='filterCol2' xs={12} md={10}>
                        <FilterAlerts
                        filters={filters}
                        onApply={onFilterChange}
                        disabled={loading}
                        />
                </Col>
                <Col id='filterCol3'/>
            </Row>
        </div>
      )}
    </div>
      <div className='alertsTableWrapper'>
         <Row id='verificationRow'>
         <Col id='verificationCol1'/>
        <Col id='verificationCol' md={10}>
            <table id='alertVerifyTable'>
                <thead>
                    <tr>
                        <th className='mainTableHead' colSpan={colCount}>{title}</th>
                    </tr>
                    <tr>
                        <th scope='col'>#</th>
                        <th scope='col'>TITLE</th>
                        <th scope='col'>CATEGORY</th>
                        <th scope='col'>SEVERITY</th>
                        {isAdmin && <th scope='col'>REPORTED BY</th>}
                        <th scope='col'>DATE REPORTED</th>
                        {/* Only show on verified list */}
                        {isVerifiedList && <th scope='col'>CONFIRMATIONS</th>}
                        {isVerifiedList && <th scope='col'>CONFIRMED BY YOU</th>}
                        <th scope='col'>VIEW</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr><td colSpan={colCount} style={{textAlign: 'center'}}>LOADING...</td></tr>
                    ) : alerts.length === 0 ? (
                        <tr><td colSpan={colCount} style={{textAlign: 'center'}}>NO ALERTS FOUND</td></tr>
                    ) : alerts.map((alrt, index) => (
                    <tr key={alrt._id} className={rowClass(alrt)}>
                        <td>{(page - 1) * pageSize + index + 1}</td>
                        <td>{alrt.title}</td>
                        <td>{alrt.category?.name || '-'}</td>
                        <td>{alrt.severity?.toUpperCase()}</td>
                        {isAdmin && <td>{alrt.reportedBy?.username || '-'}</td>}
                        <td>{dateDisplay(alrt.createdAt)}</td>
                        {/* Only show confirmations on verified list */}
                        {isVerifiedList && <td>{isVerified(alrt) ? (alrt.confirmationCount ?? 0) : '-'}</td>}
                        {isVerifiedList && <td>{confirmationStatus(alrt)}</td>}
                        <td>
                            <div className='btnDiv'>
                                <Button
                                variant='light'
                                className='viewReportBtn'
                                id='viewPanalBtn'
                                type='button'
                                onClick={() => setSelectedId(alrt._id)}
                                aria-label={`View alert ${alrt.title}`}
                                >
                                    VIEW
                                </Button>
                            </div>
                        </td>
                    </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={colCount}>
                            <div id='pagination'>
                                <Stack gap={3} id='paginationStack'>
      <div className="p-2" id='paginationBlock1'>
        <form id='alertPageSizeForm' onSubmit={(e) => e.preventDefault()}>
        <div id='pagFormInput'>        
            <label className='pagLabel' htmlFor='pageSiz'>PAGES</label>
            <select
            className='select'
            id='pageSiz'
            value={pageSize}
            onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
            >
                {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>{size}</option>
                ))}
            </select>
        </div>
        </form>
      </div>
      <div className="p-2" id='paginationBlock2'>
      <Button
      variant='light'
      id='pagBtn1'
      size='sm'
      type='button'
      disabled={loading || page <= 1}
      onClick={() => onPageChange?.(page - 1)}
     // ARIA ATTRIBUTES:
        aria-label='Previous page'
      >
        <ChevronLeft aria-hidden='true' focusable='false'/>
      </Button>
        <span id='pagPageSpan'>
            <h6 id='pagSizeText'>PAGE {page} OF {totalPages} ({total} TOTAL)</h6>
        </span>
        <Button
        variant='light'
        id='pagBtn2'
        size='sm'
        type='button'
        disabled={loading || page >= totalPages}
        onClick={() => onPageChange?.(page + 1)}
         // ARIA ATTRIBUTES:
        aria-label='Next page'
        >
            <ChevronRight aria-hidden='true' focusable='false'/>
        </Button>
      </div>
    </Stack>
                            </div>
                        </td>
                    </tr>
                </tfoot>
            </table>
        </Col>
        <Col id='verificationCol2'/>
         </Row>
         <Row id='alertMsgRow'>
         <Col id='alertMsgCol1'/>
                <Col md={10} id='alertMsgCol2'>
                      <AlertsMsg
                            currentUser={currentUser}/>
                </Col>
<Col/>
         </Row>
      </div>
      {/* PANAL */}
      <AlertPanal
      alert={selectedAlert}
      mode={mode}
      userIsAdmin={userIsAdmin}
      busy={busy}
      onClose={() => setSelectedId(null)}
      // Only pass handlers the page provided, so the panal hides buttons it cannot use
      onVerify={onVerify && ((id) => runAction(onVerify, id))}
      onDelete={onDelete && ((id) => runAction(onDelete, id))}
      onConfirm={onConfirm && ((id) => runAction(onConfirm, id, false))}
      onUnconfirm={onUnconfirm && ((id) => runAction(onUnconfirm, id, false))}
      />
    </div>
  )
}
