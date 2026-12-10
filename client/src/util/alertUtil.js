export const ALERT_BODY = {
    title: '',
    description: '',
    category: '',// Category _id (from GET /alerts/categories)
    otherCategory: '',// Name typed in IF OTHER (only sent when the 'Other' category is selected)
    severity: '',
    location: '',// Optional readable location (street, suburb, landmark)
    zone: '',// Optional Zone _id (from GET /zones/fetchZones)
    city: '',// City or town where it happened
    latitude: '',
    longitude: '',
    anonymous: false,
    date: '',// YYYY-MM-DD, date the incident happened
    media: [],// File objects from the media input
    // isVerified: false
}
export const SEVERITIES = ['low', 'medium', 'high', 'critical']; // ordered low → high
export const MAX_MEDIA = 5;// Must match MAX_MEDIA in server/util/schemaUtil.js
export const MAX_MEDIA_MB = 5;// Max size per photo, must match MAX_MEDIA_BYTES on the server
export const ACCEPTED_MEDIA = 'image/jpeg,image/png,image/webp';
export const API_URL = 'http://localhost:3001';
export const PAGE_SIZES = [10, 20, 50];// Options for the "per page" select (server caps at 50)
export const EMPTY_ALERT_FILTERS = Object.freeze({ category: '', severity: '' });// FilterAlerts.js / useAlertList.js ('' = all)
export const OTHER_CATEGORY_SLUG = 'other';// Slug of the 'Other' category (server/seedData/categories.js)
export const MAX_CATEGORY_NAME = 60;// Must match name maxlength in server/models/categorySchema.js
export const ZONE_TYPES =['Estate', 'Suburb', 'Rural', 'Other']
export const MIN_CITY_NAME = 2;// Must match city minlength in server/models/alertSchema.js
export const MAX_CITY_NAME = 50;// Must match city maxlength in server/models/alertSchema.js
// True if the zone is in the given city/town (case-insensitive)
export const isZoneInCity = (zone, city) =>
    (zone?.zoneDetails?.city || '').trim().toLowerCase() === (city || '').trim().toLowerCase();
// True if the category with this _id is the 'Other' category
export const isOtherCategory = (categories, categoryId) =>
    categories.find((c) => c._id === categoryId)?.slug === OTHER_CATEGORY_SLUG;

/*Send an authorised request to the alerts API, e.g. alertRequest('/alerts/fetchVerified?page=1&limit=10').
body (optional) is sent as JSON, e.g. alertRequest(path, { method: 'PATCH', body: { isActive: true } }).
Returns the parsed JSON body. Throws an Error with the server message if the request fails*/
export const alertRequest = async (path, { method = 'GET', signal, body } = {}) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('User is not authenticated. Please log in again.');
    const headers = { 'Authorization': `Bearer ${token}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            mode: 'cors',
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal
        });
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        throw new Error('Unable to reach the server. Please try again.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
    return data;
}

// Export formats for ExportAlerts.js (must match EXPORT_FORMATS in server/routes/alertRoutes.js)
export const EXPORT_FORMATS = [
    { value: 'csv', label: 'CSV (.csv)' },
    { value: 'xlsx', label: 'EXCEL (.xlsx)' },
];

/*Download a file from the alerts API with the user's token, e.g. alertDownload('/alerts/export?format=csv').
Saves it with the server's file name (Content-Disposition) or fallbackName.
Throws an Error with the server message if the request fails*/
export const alertDownload = async (path, fallbackName = 'download', { signal } = {}) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('User is not authenticated. Please log in again.');
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            mode: 'cors',
            headers: { 'Authorization': `Bearer ${token}` },
            signal
        });
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        throw new Error('Unable to reach the server. Please try again.');
    }
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));// Errors are sent as JSON
        throw new Error(data.message || `Download failed (${response.status}).`);
    }
    const disposition = response.headers.get('Content-Disposition') || '';
    const fileName = disposition.match(/filename="?([^";]+)"?/)?.[1] || fallbackName;
    // Save the file through a temporary link
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return fileName;
}

// Today's date as YYYY-MM-DD in local time (used as the default and max date)
export const todayISO = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

// Fresh form data with today's date filled in
export const newAlertBody = () => ({ ...ALERT_BODY, media: [], date: todayISO() });

/*Returns an error message if the alert form data is invalid, otherwise null.
isOther: true when the selected category is 'Other' (IF OTHER is then required)*/
export const validateAlertData = (data, { isOther = false } = {}) => {
    if (!data.title.trim()) return 'Title is required.';
    if (data.title.trim().length > 120) return 'Title cannot exceed 120 characters.';
    if (!data.description.trim()) return 'Description is required.';
    if (data.description.trim().length > 2000) return 'Description cannot exceed 2000 characters.';
    if (!data.category) return 'Please select a category.';
    if (isOther && !data.otherCategory.trim()) return 'Please specify the category in IF OTHER.';
    if (isOther && data.otherCategory.trim().length > MAX_CATEGORY_NAME) return `IF OTHER cannot exceed ${MAX_CATEGORY_NAME} characters.`;
    if (!SEVERITIES.includes(data.severity)) return 'Please select a severity.';
    const city = data.city.trim();
    if (!city) return 'City or town is required.';
    if (city.length < MIN_CITY_NAME) return `City or town name must be at least ${MIN_CITY_NAME} characters long.`;
    if (city.length > MAX_CITY_NAME) return `City or town name cannot exceed ${MAX_CITY_NAME} characters.`;
    const lat = Number(data.latitude);
    const lng = Number(data.longitude);
    if (data.latitude === '' || data.longitude === '' || !Number.isFinite(lat) || !Number.isFinite(lng)
        || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return 'A valid latitude and longitude is required. Use "USE MY LOCATION" or enter them manually.';
    }
    if (!data.date) return 'Date is required.';
    if (data.date > todayISO()) return 'The date cannot be in the future.';
    if (data.media.length > MAX_MEDIA) return `A maximum of ${MAX_MEDIA} photos can be uploaded.`;
    if (data.media.some((file) => file.size > MAX_MEDIA_MB * 1024 * 1024)) return `Each photo must be smaller than ${MAX_MEDIA_MB}MB.`;
    return null;
}

// Build the multipart/form-data body for POST /alerts/report
export const buildAlertFormData = (data) => {
    const formData = new FormData();
    formData.append('title', data.title.trim());
    formData.append('description', data.description.trim());
    formData.append('category', data.category);
    if (data.otherCategory.trim()) formData.append('otherCategory', data.otherCategory.trim());// Cleared by ReportForm.js unless 'Other' is selected
    formData.append('severity', data.severity);
    formData.append('address', data.location.trim());
    formData.append('city', data.city.trim());
    if (data.zone) formData.append('zone', data.zone);// Optional, only sent when a zone is selected
    formData.append('latitude', String(data.latitude));
    formData.append('longitude', String(data.longitude));
    formData.append('date', data.date);
    formData.append('anonymous', String(data.anonymous));
    data.media.forEach((file) => formData.append('media', file));
    return formData;
}