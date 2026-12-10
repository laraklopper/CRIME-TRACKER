import React, { useEffect, useRef, useState } from 'react'
import '../css/componentCSS/ReportForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Asterisk, Cctv, LocateFixed, MapPin, RotateCcwIcon } from 'lucide-react';
import { SEVERITIES, MAX_MEDIA, MAX_MEDIA_MB, ACCEPTED_MEDIA, MAX_CATEGORY_NAME, MIN_CITY_NAME, MAX_CITY_NAME, todayISO, isOtherCategory, isZoneInCity } from '../util/alertUtil';

// Red asterisk shown next to required inputs
const RequiredMark = () => (
    <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
)

//ReportForm function component
export default function ReportForm(//Export default ReportForm.js function component
    {//PROPS PASSED FROM PARENT COMPONENT(Report.js)
        alertData,
        setAlertData,
        resetAlertForm,
        categories = [],
        zones = [],
        currentUser,
        addAlert,
        loadingAlert
    }
) {
    const [locating, setLocating] = useState(false)// true while the browser looks up the location
    const [locationMsg, setLocationMsg] = useState('')// Status message for the location lookup
    const mediaInputRef = useRef(null)
    const showOtherCategory = isOtherCategory(categories, alertData.category)// true when 'Other' is selected
    // Zones for the ZONE select: only zones in the typed CITY/TOWN (every zone while it is empty)
    const zoneOptions = alertData.city.trim()
        ? zones.filter((zone) => isZoneInCity(zone, alertData.city))
        : zones

    // The file input can't be controlled, so clear it when the form's media list is emptied
    useEffect(() => {
        if (alertData.media.length === 0 && mediaInputRef.current) {
            mediaInputRef.current.value = ''
        }
    }, [alertData.media])

    //=======EVENT LISTENERS======
    // Function to handleForm submission
    const handleSubmit = (event) => {
        event.preventDefault()
        addAlert()
    }

    //Function to handleForm input changes
    const handleInputChange = (event) => {
        const { name, type, checked } = event.target;
        const value = type === 'checkbox' ? checked : event.target.value;
        setAlertData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    /*Function to handle category changes. Fills in the category's default severity if none is selected yet
    and clears IF OTHER when a category other than 'Other' is picked*/
    const handleCategoryChange = (event) => {
        const categoryId = event.target.value
        const selected = categories.find((c) => c._id === categoryId)
        setAlertData((prev) => ({
            ...prev,
            category: categoryId,
            otherCategory: isOtherCategory(categories, categoryId) ? prev.otherCategory : '',
            severity: prev.severity || selected?.defaultSeverity || ''
        }))
    }

    // Function to handle CITY/TOWN changes. Clears the ZONE if it is not in the new city/town
    const handleCityChange = (event) => {
        const city = event.target.value
        setAlertData((prev) => {
            const selectedZone = zones.find((z) => z._id === prev.zone)
            return {
                ...prev,
                city,
                zone: selectedZone && isZoneInCity(selectedZone, city) ? prev.zone : ''
            }
        })
    }

    // Function to handle ZONE changes. Fills in CITY/TOWN from the selected zone
    const handleZoneChange = (event) => {
        const zoneId = event.target.value
        const selectedZone = zones.find((z) => z._id === zoneId)
        setAlertData((prev) => ({
            ...prev,
            zone: zoneId,
            city: selectedZone?.zoneDetails?.city || prev.city
        }))
    }

    // Function to handle the selected photos
    const handleMediaChange = (event) => {
        const files = Array.from(event.target.files || [])
        if (files.length > MAX_MEDIA) {
            alert(`A maximum of ${MAX_MEDIA} photos can be uploaded.`)
            event.target.value = ''
            setAlertData((prev) => ({ ...prev, media: [] }))
            return
        }
        const tooLarge = files.find((file) => file.size > MAX_MEDIA_MB * 1024 * 1024)
        if (tooLarge) {
            alert(`${tooLarge.name} is larger than ${MAX_MEDIA_MB}MB.`)
            event.target.value = ''
            setAlertData((prev) => ({ ...prev, media: [] }))
            return
        }
        setAlertData((prev) => ({ ...prev, media: files }))
    }

    // Function to fill in the latitude and longitude from the browser's location
    const fillMyLocation = () => {
        if (!navigator.geolocation) {
            setLocationMsg('Location is not supported by this browser. Enter the coordinates manually.')
            return
        }
        setLocating(true)
        setLocationMsg('Finding your location...')
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setAlertData((prev) => ({
                    ...prev,
                    latitude: position.coords.latitude.toFixed(6),
                    longitude: position.coords.longitude.toFixed(6)
                }))
                setLocationMsg('Location added.')
                setLocating(false)
            },
            (error) => {
                console.error('[ERROR: ReportForm.js, fillMyLocation]', error.message)
                setLocationMsg(error.code === error.PERMISSION_DENIED
                    ? 'Location permission denied. Enter the coordinates manually.'
                    : 'Unable to find your location. Enter the coordinates manually.')
                setLocating(false)
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        )
    }

    // Function to clearForm
    const clearForm = () => {
        const confirmClear = window.confirm(// Ask the user to confirm before clearing all input fields
            "Are you sure you want to clear the form?"
        );
        if (!confirmClear) return;
        resetAlertForm()
        setLocationMsg('')
    }

    //==============JSX RENDERING=============
    return (
        <form id='addReportForm' method='POST' onSubmit={handleSubmit} aria-busy={loadingAlert} encType='multipart/form-data'>
            {/* -----------Screen Reader Heading---------------- */}
            <p className='visually-hidden'>report alert form</p>
            {/* --------HEADING STACK----------- */}
            <Stack gap={3} id='reportFormHeadStack'>
                <div className="p-2" id='formHeadingBlock'>
                    <span className='formHeadingSpan'>
                        <Cctv size={28} aria-hidden='true' focusable='false' />
                        <h3 id='formHeading'>REPORT ALERT</h3>
                    </span>
                </div>
                <div className="p-2" id='reportFormText'>
                    <span className='formTextSpan'>
                        <p className='formDataText'>REPORT ANY ALERTS</p>
                        <p className='formDataText'>REPORTS HAVE TO BE VERIFIED</p>
                    </span>
                </div>
            </Stack>
            {/* ========FORM INPUT============== */}
            <div id='reportFormInput'>
                {/* GROUP 1: Title + DESCRIPTION + CATEGORY + SEVERITY */}
                <fieldset id='reportGroup1' disabled={loadingAlert}>
                    <legend>REPORT/ALERT DETAILS</legend>
                    {/* STACK 1 */}
                    <Stack gap={3} id='reportFormStack1'>
                        {/* TITLE: value={alertData.title} */}
                        <div className="p-2" id='reportTitleBlock'>
                            <label className='reportLabel' htmlFor='alertTitleInput'>TITLE:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    required
                                    placeholder='TITLE'
                                    id='alertTitleInput'
                                    name='title'
                                    maxLength={120}
                                    value={alertData.title}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES:
                                    aria-label='Alert Title Input'
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        {/* CATEGORY:
                        select: value={alertData.category} */}
                        <div className="p-2" id='reportCategoryBlock'>
                            <div className='formInputDiv'>
                                <label className='reportLabel' htmlFor='alertCategoryInput'>CATEGORY:</label>
                                <select
                                    className='input'
                                    id='alertCategoryInput'
                                    name='category'
                                    required
                                    value={alertData.category}
                                    onChange={handleCategoryChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='true'
                                >
                                    <option value=''>{categories.length ? 'SELECT' : 'LOADING...'}</option>
                                    {categories.map((category) => (
                                        <option key={category._id} value={category._id}>{category.name}</option>
                                    ))}
                                </select>
                                <RequiredMark />
                            </div>
                            {/* Conditional rendering: only display id='otherCategoryDiv' when the user selects 'Other'.
                            The server adds the typed name to the categories (POST /alerts/report, otherCategory)
                            value={alertData.otherCategory} */}
                            {showOtherCategory && (
                                <div id='otherCategoryDiv'>
                                    {/* IF OTHER:  */}
                                    <label className='reportLabel' htmlFor='ifOtherInput'>IF OTHER:</label>
                                    <div className='formInputDiv'>
                                        <input
                                            className='input'
                                            id='ifOtherInput'
                                            required
                                            placeholder='SPECIFY IF OTHER'
                                            name='otherCategory'
                                            maxLength={MAX_CATEGORY_NAME}
                                            value={alertData.otherCategory}
                                            onChange={handleInputChange}
                                            // ARIA ATTRIBUTES:
                                            aria-required='true'
                                        />
                                        <RequiredMark />
                                    </div>
                                </div>
                            )}
                        </div>
                    </Stack>
                    {/* STACK 2 */}
                    <Stack gap={3} id='reportFormStack2'>
                        {/* DESCRIPTION: value={alertData.description} */}
                        <div className="p-2" id='reportDescripBlock'>
                            <label className='reportLabel' htmlFor='alertDescriptionInput'>DESCRIPTION:</label>
                            <div className='formInputDiv'>
                                <textarea
                                    required
                                    id='alertDescriptionInput'
                                    name='description'
                                    placeholder='WHAT HAPPENED?'
                                    maxLength={2000}
                                    value={alertData.description}
                                    onChange={handleInputChange}
                                    className='inputText'
                                    // ARIA ATTRIBUTES:
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        {/* SEVERITY:
                        select: value={alertData.severity}
                        option: value=(sever) */}
                        <div className="p-2" id='reportSeverityBlock'>
                            <label className='reportLabel' htmlFor='alertSeverityInput'>SEVERITY:</label>
                            <div className='formInputDiv'>
                                <select
                                    className='input'
                                    id='alertSeverityInput'
                                    required
                                    name='severity'
                                    value={alertData.severity}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='true'
                                >
                                    <option value={''}>SELECT</option>
                                    {SEVERITIES.map((sever) => (
                                        <option key={sever} value={sever}>{sever.toUpperCase()}</option>
                                    ))}
                                </select>
                                <RequiredMark />
                            </div>
                        </div>
                    </Stack>
                </fieldset>
                {/* GROUP 2: LOCATION*/}
                <fieldset id='reportGroup2' disabled={loadingAlert}>
                    <legend><MapPin aria-hidden='true' focusable='false' />LOCATION</legend>
                    {/* STACK  3*/}
                    <Stack direction="horizontal" gap={3} id='reportFormStack3'>
                        {/* LOCATION value={alertData.location} */}
                        <div className="p-2" id='reportLocationBlock'>
                            <label className='reportLabel' htmlFor='reportLocationInput'>LOCATION:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    id='reportLocationInput'
                                    placeholder='STREET, SUBURB OR LANDMARK'
                                    name='location'
                                    maxLength={200}
                                    value={alertData.location}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='false'
                                />
                            </div>
                        </div>
                        {/* ZONE (optional): value={alertData.zone}
                        Only zones in the typed CITY/TOWN are listed. Picking a zone fills in CITY/TOWN */}
                        <div className="p-2 " id='reportZoneBlock'>
                            <label className='reportLabel' htmlFor='reportZoneInput'>ZONE:</label>
                            <div className='formInputDiv'>
                                <select
                                    className='input'
                                    id='reportZoneInput'
                                    name='zone'
                                    value={alertData.zone}
                                    onChange={handleZoneChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='false'
                                >
                                    <option value={''}>{zoneOptions.length ? 'SELECT' : 'NO ZONES'}</option>
                                    {zoneOptions.map((zone) => (
                                        <option key={zone._id} value={zone._id}>
                                            {zone.zoneName} ({zone.zoneDetails?.city})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="p-2 ms-auto">
                           <p className='inputMsg'>OPTIONAL LOCATION DETAILS</p>
                        </div>
                    </Stack>
                    {/* STACK 4 */}
                    <Stack direction="horizontal" gap={3} id='reportFormStack4'>
                        {/* CITY/TOWN: value={alertData.city} */}
                        <div className="p-2" id='reportCityBlock'>
                            <label className='reportLabel' htmlFor='reportCityInput'>CITY/TOWN:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    id='reportCityInput'
                                    required
                                    placeholder='CITY/TOWN'
                                    name='city'
                                    minLength={MIN_CITY_NAME}
                                    maxLength={MAX_CITY_NAME}
                                    value={alertData.city}
                                    onChange={handleCityChange}
                                    // ARIA ATTRIBUTES:
                                    aria-label='city or town input'
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        <div className="p-2 ms-auto"></div>
                        <div className="p-2"></div>
                    </Stack>
                    {/* STACK 5 */}
                    <Stack direction="horizontal" gap={3} id='reportFormStackCoords'>
                        <div className="p-2" id='reportLatitudeBlock'>
                            {/* LATITUDE */}
                            <label className='reportLabel' htmlFor='reportLatitudeInput'>LATITUDE:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    id='reportLatitudeInput'
                                    type='number'
                                    step='any'
                                    min={-90}
                                    max={90}
                                    required
                                    placeholder='-26.204100'
                                    name='latitude'
                                    value={alertData.latitude}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        <div className="p-2" id='reportLongitudeBlock'>
                            {/* LONGITUDE:  value={alertData.longitude}*/}
                            <label className='reportLabel' htmlFor='reportLongitudeInput'>LONGITUDE:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    id='reportLongitudeInput'
                                    type='number'
                                    step='any'
                                    min={-180}
                                    max={180}
                                    required
                                    placeholder='28.047300'
                                    name='longitude'
                                    value={alertData.longitude}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES:
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        <div className="p-2 ms-auto" id='geoLocationBlock'>
                            <p className='inputMsg' aria-live='polite'>{locationMsg || 'ADD THE GEOGRAPHIC LOCATION'}</p>
                             <Button
                                variant='secondary'
                                id='useLocationBtn'
                                type='button'
                                onClick={fillMyLocation}
                                disabled={locating || loadingAlert}
                                // ARIA ATTRIBUTES:
                                aria-label='Use my current location for latitude and longitude'
                            >
                                <LocateFixed size={16} aria-hidden='true' focusable='false' /> {locating ? 'LOCATING...' : 'USE MY LOCATION'}
                            </Button>
                        </div>
                    </Stack>
                </fieldset>
                {/* GROUP 3: REPORTED BY USERNAME + ANONYMOUS CHECKBOX + DATE */}
                <fieldset id='reportGroup3' disabled={loadingAlert}>
                    <legend>USER DATA</legend>
                    {/* STACK 6 */}
                    <Stack direction="horizontal" gap={3} id='reportFormStackUser'>
                        {/* REPORTED BY value={currentUser?.username || ''} */}
                        <div className="p-2" id='reportedByBlock'>
                            <label className='reportLabel' htmlFor='reportedByInput'>REPORTED BY:</label>
                            <div className='formInputDiv'>
                                <input
                                    className='input'
                                    id='reportedByInput'
                                    readOnly
                                    name='username'
                                    value={currentUser?.username || ''}
                                    // ARIA ATTRIBUTES:
                                    aria-readonly='true'
                                    aria-required='true'
                                />
                            </div>
                        </div>
                        {/* ANONYMOUS checked={alertData.anonymous}*/}
                        <div className="p-2" id='anonCheckBoxBlock'>
                            {/* OPTIONAL */}
                            <label className='reportLabel' htmlFor='anonymousCheckbox'>ANONYMOUS:</label>
                            <input
                                type='checkbox'
                                id='anonymousCheckbox'
                                name='anonymous'
                                checked={alertData.anonymous}
                                onChange={handleInputChange}
                                // ARIA ATTRIBUTES:
                                aria-describedby='anonymousMsg'
                                aria-required='false'
                            />
                        </div>
                        <div className="p-2 ms-auto">
                            <p className='inputMsg'>REPORT CAN BE MADE ANONYMOUS</p>
                        </div>
                    </Stack>
                    {/* STACK 7 */}
                    <Stack direction="horizontal" gap={3} id='reportFormStack7'>
                        <div className="p-2" id='reportedDateBlock'>
                            <label className='reportLabel' htmlFor='reportDateInput'>DATE:</label>
                            <div className='formInputDiv'>
                                {/* DATE THE INCIDENT HAPPENED (defaults to today, cannot be in the future)
                                value={alertData.date}*/}
                                <input
                                    className='input'
                                    id='reportDateInput'
                                    required
                                    type='date'
                                    name='date'
                                    max={todayISO()}
                                    value={alertData.date}
                                    onChange={handleInputChange}
                                    // ARIA ATTRIBUTES
                                    aria-required='true'
                                />
                                <RequiredMark />
                            </div>
                        </div>
                        <div className="p-2 ms-auto" />
                        <div className="p-2" />
                    </Stack>
                </fieldset>
                {/* GROUP 4 : OPTIONAL MEDIA DATA*/}
                <fieldset id='reportGroup4' disabled={loadingAlert}>
                    <legend>OPTIONAL MEDIA DATA</legend>
                    {/* STACK 8 */}
                    <Stack direction="horizontal" gap={3} id='reportFormStack8'>
                        {/* MEDIA: */}
                        <div className="p-2" id='mediaInputBlock'>
                            <label className='reportLabel' htmlFor='reportMediaInput'>MEDIA:</label>
                            <input
                                type='file'
                                id='reportMediaInput'
                                className='input'
                                name='media'
                                accept={ACCEPTED_MEDIA}
                                multiple
                                ref={mediaInputRef}
                                onChange={handleMediaChange}
                                // ARIA ATTRIBUTES:
                                aria-describedby='mediaMsg'
                            />
                        </div>
                        <div className="p-2 ms-auto"></div>
                        <div className="p-2">
                            <p className='inputMsg' id='mediaMsg' aria-live='polite'>
                                {alertData.media.length
                                    ? `${alertData.media.length} OF ${MAX_MEDIA} PHOTOS SELECTED`
                                    : `UP TO ${MAX_MEDIA} PHOTOS (JPEG, PNG, WEBP), MAX ${MAX_MEDIA_MB}MB EACH`}
                            </p>
                        </div>
                    </Stack>
                </fieldset>
            </div>
            {/* ==========END OF INPUT============= */}
            <div id='reportGroup5'>
            {/* STACK 8 */}
                <Stack direction="horizontal" gap={3} id='reportFormStack9'>
                    {/* REQUIRED INFO */}
                    <div className="p-2" id='requiredInfo'>
                        <p className='infoMsg'>
                            <small><Asterisk color="#C22419" fontWeight={700} size={12} aria-hidden='true' focusable='false' /> Indicates required information</small>
                        </p>
                    </div>
                    <div className="p-2 ms-auto">
                        <Button
                            variant='warning'
                            id='addAlertBtn'
                            type='submit'
                            disabled={loadingAlert}
                            // ARIA ATTRIBUTES:
                            aria-label={loadingAlert ? 'Saving...' : 'ADD ALERT'}
                            aria-disabled={loadingAlert}
                        >
                            {loadingAlert ? 'Saving...' : 'ADD ALERT'}
                        </Button>
                    </div>
                    <div className="vr" />
                    <div className="p-2">
                        <Button
                            variant='danger'
                            id='clearFormBtn'
                            onClick={clearForm}
                            type='button'
                            disabled={loadingAlert}
                            // ARIA ATTRIBUTES:
                            aria-label='Clear form button'
                            aria-disabled={loadingAlert}
                        >
                            <RotateCcwIcon fontWeight={700} aria-hidden='true' focusable='false' />  CLEAR FORM
                        </Button>
                    </div>
                </Stack>
            </div>
        </form>
    )
}
