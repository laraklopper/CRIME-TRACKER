//ZonesList.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useEffect, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/Tables.css';
// IMPORT UTILITY FUNCTIONS
import { alertRequest as apiRequest } from '../util/alertUtil';

/*List of zones on the MANAGE ZONES page (AlertZones.js).
- GET /zones/fetchZones fills the table (admin: every zone, other users: active public zones)
- MANAGER STATUS shows PENDING until the zone manager accepts on the Notifications page
  (VerifyZoneManager.js), ACCEPTED after, or NO MANAGER if none is assigned / the request was rejected
reloadKey: change it (e.g. after POST /zones/addZone) to reload the list*/
const COL_COUNT = 8

// Status text and row class for the zone manager
const managerStatus = (zone) => {
    if (!zone.zoneManager) return { text: 'NO MANAGER', className: 'manager-none' }
    if (zone.managerVerified) return { text: 'ACCEPTED', className: 'manager-accepted' }
    return { text: 'PENDING', className: 'manager-pending' }
}

export default function ZonesList({ reloadKey, setError }) {
    const [zones, setZones] = useState([])
    const [loading, setLoading] = useState(false)

    // GET /zones/fetchZones
    const loadZones = useCallback(async (signal) => {
        setLoading(true)
        try {
            const data = await apiRequest('/zones/fetchZones', { signal })
            setZones(Array.isArray(data.zones) ? data.zones : [])
        } catch (error) {
            if (error.name === 'AbortError') return
            setError?.(error.message)
            console.error('[ERROR: ZonesList.js, loadZones]', error.message)
        } finally {
            if (!signal?.aborted) setLoading(false)
        }
    }, [setError])

    useEffect(() => {
        const controller = new AbortController()
        loadZones(controller.signal)
        return () => controller.abort()
    }, [loadZones, reloadKey])

    const pendingCount = zones.filter((z) => z.zoneManager && !z.managerVerified).length
//================JSX RENDERING================
  return (
    <div id='zonesTableWrapper'>
        <table id='zonesTable' aria-busy={loading} aria-describedby='zonesPendingMsg'>
            <thead>
                <tr>
                    <th className='mainTableHead' colSpan={COL_COUNT}>ZONES</th>
                </tr>
                <tr>
                    <th scope='col'>#</th>
                    <th scope='col'>ZONE NAME</th>
                    <th scope='col'>CITY/TOWN</th>
                    <th scope='col'>TYPE</th>
                    <th scope='col'>PUBLIC</th>
                    <th scope='col'>ACTIVE</th>
                    <th scope='col'>ZONE MANAGER</th>
                    <th scope='col'>MANAGER STATUS</th>
                </tr>
            </thead>
            <tbody>
                {loading && zones.length === 0 && (
                    <tr><td colSpan={COL_COUNT}>Loading zones...</td></tr>
                )}
                {!loading && zones.length === 0 && (
                    <tr><td colSpan={COL_COUNT}>No zones found.</td></tr>
                )}
                {zones.map((zone, i) => {
                    const status = managerStatus(zone)
                    return (
                <tr key={zone._id} className={status.className}>
                    <td>{i + 1}</td>
                    <td>{zone.zoneName}</td>
                    <td>{zone.zoneDetails?.city}</td>
                    <td>{zone.zoneDetails?.zoneType}</td>
                    <td>{zone.zoneDetails?.isPublic ? 'YES' : 'NO'}</td>
                    <td>{zone.isActive ? 'YES' : 'NO'}</td>
                    <td>{zone.zoneManager?.username || '-'}</td>
                    <td>
                        <span className={`managerStatus ${status.className}`}>{status.text}</span>
                    </td>
                </tr>
                    )
                })}
            </tbody>
        </table>
        <p className='infoText' id='zonesPendingMsg' aria-live='polite'>
            {pendingCount > 0
                ? `${pendingCount} zone manager request(s) waiting for the user to accept.`
                : ''}
        </p>
    </div>
  )
}
