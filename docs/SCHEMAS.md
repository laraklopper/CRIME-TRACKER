# SCHEMAS

## TABLE OF CONTENTS
1. [userSchema]
2. [alertSchema]
3. [categorySchema]

## 1. userSchema

|Field| Data type| required | Notes|
|-----|--------|-------|---------|
|username| String | True| required for Login |
|fullName.firstName|True | Nested field |
|fullName.lastName| String |True|
|contactDetails.email | String |True
|contactDetails.contactNumber |
|dateOfBirth| Date| True | 
| address.streetAddress| String|
|address.line2 | String | False |
|address.city | String | True |nested field|
|address.province | String |True| nested field|
| residentialStatus | String | True | enum=[] 
|reputation| Number | False |  |
| password | String |True|


reputation is a trust score for each user. It records how reliable their reports have been, so the app can treat proven reporters differently from new or unreliable ones. 
Every account starts at 0. The score goes up when a user's reports turn out to be true, and down when they turn out to be false or harmful.

REPUTATION:
|EVENT | CHANGE| ENDPOINT|
|----------|-----|----|
|User's alert is verified |+5|PATCH /alerts/verify/:id|
|User's alert is dismissed as false|-5|DELETE /alerts/delete/:id (pending alerts only)|
|users alert is confirmed by another user|+1|PATCH /alerts/confirm/:id|
|another user removes their confirmation|-1|PATCH /alerts/unconfirm/:id|

The point values are set in `REPUTATION` in [userUtil.js](../server/util/userUtil.js).
Reputation never goes below 0. Points are not reversed when an alert is deleted (only the -5 for rejecting a pending alert applies).

[userSchema.js](../server/models/userSchema.js)

## 2. alertSchema

|Field| Data type| required | Notes|
|-----|--------|-------|---------|

[alertSchema.js](../server/models/alertSchema.js)

## 3. categorySchema

|Field| Data type| required | Notes|
|-----|--------|-------|---------|

## 4. Shared Utilities

