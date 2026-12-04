import React, { useCallback, useEffect, useState } from 'react'
import '../css/componentCSS/Tables.css'
import Form from 'react-bootstrap/Form';
import { alertRequest, OTHER_CATEGORY_SLUG } from '../util/alertUtil';
import { dateDisplay } from '../util/dateUtil';

/*Admin table of every category with a switch to activate/deactivate it (used by ManageAlerts.js).
- GET /alerts/categories/all: all categories, inactive first (new IF OTHER names start inactive)
- PATCH /alerts/categories/:id/active: { isActive }
Active categories are shown in the ReportForm.js CATEGORY select*/
export default function CategoryManager({ setError }) {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [savingId, setSavingId] = useState(null)// Id of the category being updated

    // Fetch all categories. signal is used to cancel the request on unmount
    const loadCategories = useCallback(async (signal) => {
        setLoading(true)
        try {
            const data = await alertRequest('/alerts/categories/all', { signal })
            setCategories(data.categories || [])
        } catch (error) {
            if (error.name === 'AbortError') return// Component unmounted
            setError?.(error.message)
            console.error('[ERROR: CategoryManager.js, loadCategories]', error.message)
        } finally {
            if (!signal?.aborted) setLoading(false)
        }
    }, [setError])

    useEffect(() => {
        const controller = new AbortController()
        loadCategories(controller.signal)
        return () => controller.abort()
    }, [loadCategories])

    // Activate/deactivate a category, then update it in the list
    const toggleCategory = async (category) => {
        const isActive = !category.isActive
        setSavingId(category._id)
        try {
            await alertRequest(`/alerts/categories/${category._id}/active`, { method: 'PATCH', body: { isActive } })
            setCategories((prev) => prev.map((c) => (c._id === category._id ? { ...c, isActive } : c)))
        } catch (error) {
            setError?.(error.message)
            alert(error.message)
            console.error('[ERROR: CategoryManager.js, toggleCategory]', error.message)
        } finally {
            setSavingId(null)
        }
    }

    const inactiveCount = categories.filter((c) => !c.isActive).length

  return (
    <div id='categoryManager' className='alertsTableWrapper'>
        <table id='categoryTable'>
            <thead>
                <tr>
                    <th className='mainTableHead' colSpan={5}>
                        CATEGORIES {inactiveCount > 0 && `(${inactiveCount} INACTIVE)`}
                    </th>
                </tr>
                <tr>
                    <th>NAME</th>
                    <th>DEFAULT SEVERITY</th>
                    <th>ALERTS</th>
                    <th>DATE ADDED</th>
                    <th>ACTIVE</th>
                </tr>
            </thead>
            <tbody>
                {loading ? (
                    <tr><td colSpan={5} style={{textAlign: 'center'}}>LOADING...</td></tr>
                ) : categories.length === 0 ? (
                    <tr><td colSpan={5} style={{textAlign: 'center'}}>NO CATEGORIES FOUND</td></tr>
                ) : categories.map((category) => {
                    const isOther = category.slug === OTHER_CATEGORY_SLUG// 'Other' must stay active for IF OTHER
                    return (
                    <tr key={category._id}>
                        <td>{category.name}</td>
                        <td>{category.defaultSeverity?.toUpperCase()}</td>
                        <td>{category.alertCount}</td>
                        <td>{dateDisplay(category.createdAt)}</td>
                        <td>
                            <Form.Check
                                type='switch'
                                id={`categoryActive-${category._id}`}
                                checked={category.isActive}
                                disabled={isOther || savingId === category._id}
                                onChange={() => toggleCategory(category)}
                                label={category.isActive ? 'ACTIVE' : 'INACTIVE'}
                                // ARIA ATTRIBUTES:
                                aria-label={`${category.isActive ? 'Deactivate' : 'Activate'} category ${category.name}`}
                                title={isOther ? "'Other' is always active" : undefined}
                            />
                        </td>
                    </tr>
                    )
                })}
            </tbody>
        </table>
    </div>
  )
}
