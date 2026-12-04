import { useCallback, useEffect, useState } from 'react'
import { alertRequest, PAGE_SIZES } from '../util/alertUtil'

/*Hook that loads one page of alerts from an alerts list endpoint
(e.g. '/alerts/fetchPending' or '/alerts/fetchVerified') and keeps the paging state.
Used by ManageAlerts.js and Alerts.js to feed AlertVerification.js*/
export default function useAlertList(endpoint, setError) {
    const [alerts, setAlerts] = useState([])
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(PAGE_SIZES[0])
    const [totalPages, setTotalPages] = useState(1)
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)// Bump to re-fetch the current page

    useEffect(() => {
        const controller = new AbortController()
        const load = async () => {
            setLoading(true)
            try {
                const data = await alertRequest(`${endpoint}?page=${page}&limit=${pageSize}`, { signal: controller.signal })
                setAlerts(data.alerts || [])
                setTotalPages(data.totalPages || 1)
                setTotal(data.total || 0)
                if (data.page && data.page !== page) setPage(data.page)// Server moved us to the last page
            } catch (error) {
                if (error.name === 'AbortError') return// Component unmounted or paging changed
                setError?.(error.message)
                console.error(`[ERROR: useAlertList.js, ${endpoint}]`, error.message)
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }
        load()
        return () => controller.abort()
    }, [endpoint, page, pageSize, reloadKey, setError])

    const reload = useCallback(() => setReloadKey((k) => k + 1), [])

    // Changing the page size goes back to page 1
    const changePageSize = useCallback((size) => {
        setPageSize(size)
        setPage(1)
    }, [])

    return { alerts, page, pageSize, totalPages, total, loading, setPage, changePageSize, reload }
}
