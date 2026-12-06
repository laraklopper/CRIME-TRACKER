# HTML STYLES

General styling formats, not all formats apply for all HTML react.js tags.

## 1. BODY/HTML/ROOT/CONTAINER

### 1.1. html, body
```css
html, body{
    overflow: visible;
 margin: 0px 0px 0px 0px;
padding: 0px 0px 0px 0px;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-color: #829f45;
  border-color: #829f45;
}
```
### 1.2. Root

```css
#root {
   background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  overflow: visible;
  background-color: #829f45;
  margin: 0px 0px;
  padding: 0px;
  display: flex;
  justify-content: center;
  width: 100%;
  height: 100%;
}
```
### 1.3. CONTAINER

**APP CONTAINER**
Bootstrap container
```css
#appContainer{
  display: grid;
  width: 100%;
  margin: 0px;
  padding: 10px;
}
```
**PAGE CONTAINER**
*div* tag

```css
#pageContainer{
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    margin: 0px;
    padding: 0px;
    gap: 10px;
}
```


## 2. HEADER/FOOTER

### 2.1. HEADER
```css
#header{
   display: flex;
    flex-direction: column;
    align-items: center;
    background-color: #06677A;
    width: 100%;
    margin: 10px 0px 0px 0px;
    padding: 0px;
}
```

### 2.2. FOOTER
```css
#footer{
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0px;
    padding: 0px;
    width: 100%;
    background-color: #06677A;
}
#logoutBtn{
    width: 180px;
    height: 40px;
    align-items: center;
    color: #000;
    font-weight: 700;
    font-family: "Fira Mono", monospace;
    display: flex;
    letter-spacing: 2px;
    justify-content: center;
    margin: 0px;
    padding: 0px;
    border: solid 2px #323A42;
}
#logoutBtn:hover{
     color: #E8F0F6;
    background:#323A42
}
```
## 3. SECTION

```css
#section1{
   display: flex;
    flex-direction: column;
    padding: 0px;
    width: 100%;
    margin: 0px;
    background-color: #A7BCD1;
}

#section2{
   display: flex;
    background-color: #6b839b;
    width: 100%;
    margin: 0px;
    padding: 0px;
    color: #7c2828;
}
```

## 4. NAVIGATION BAR

### 4.1. LAYOUT
```css
#navigation{
       width: 100%;
    margin: 0px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-radius: 8px;
    padding: 5px;
    background-color: #8797A8;
}
```
```css
#navbar{
    display: flex;
    gap: 10px;
    list-style-type: none;
    color: #000;
    margin: 0px;
    padding: 0px;
    background-color: gainsboro;
}
```

### 4.2. NAVIGATION LINKS

Links for different pages use the react-router-dom `<NavLink>` component
```css
.refLink{
    display: flex;
    letter-spacing: 2px;
    align-items: center;
    width: 230px;
    font-family: "Roboto Mono", monospace;
    margin: 0px;
    color: #000;
    padding: 0px;
    text-decoration: none;
    height: 40px;
    font-weight: 700;
    justify-content: center;
    border-radius: 5px;
    text-align: center;
    background-color: #E8F0F6;
    border: solid 2px #323A42;
}
.refLink:hover{
    background-color: #323A42;
    color: #E8F0F6;
    text-decoration: underline;
}
.refLink:active{
     background-color: #323A42;
    color: #E8F0F6;
    text-decoration: underline;
}
```

## 5. FORMS

```css
#form{
   display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    margin: 0px;
    padding: 10px 5px;
    background-color: #777d83;
}
```
### 5.1. FORM LAYOUT
```CSS
#formPanal{
  background-color: #4D5359;
}
#formHeadingBlock{
    display: flex;
    justify-content: center;
    margin: 0px;
    padding: 0px;
}
/* INPUT AREA */
#formInput{
    width: 80%;
    margin: 0px;
    padding: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    background-color: #BFBFBF;
}
/* FIELDSET GROUP */
#regisGroup1{
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 0px;
    margin: 0px;
    background-color: #999999;
    gap: 0px;
    border: #323A42 solid 2px;
    border-radius: 5px;
}
#group1 > legend{
    float: none;
    width: auto;
    font-size: 14px;
    margin: 0px;
    padding: 0px 5px;
    font-family: "Fira Sans", sans-serif;
    font-weight: 700;
    letter-spacing: 2px;
}
```
### 5.2. INPUT
```css
.inputText{
       display: flex;
    font-family: "Fira Mono", monospace;
    font-weight: 700;
    width: 200px;
    border-radius: 5px;
    overflow-y: scroll;
}
.input{
    display: flex;
    font-family: "Fira Mono", monospace;
    font-weight: 700;
    justify-content: center;
    width: 200px;
    border-radius: 5px;
    height: 40px;
    text-align: center;
    margin: 0px;
    padding: 0px;
}
```
### 5.3. TEXT
```css
.label{
font-weight: 700;
    font-family: "Fira Mono", monospace;
     font-weight: 700;
  margin: 0px;
  letter-spacing: 1px;
  padding: 0px;
}
```
### 5.4. FORM BUTTONS

**SUBMIT FORM BUTTON**

The general bootstrap variant for submit form button is light

```css
#submitBtn{
  width: 180px;
    height: 40px;
    color: #000;
    font-weight: 700;
    font-family: "Fira Mono", monospace;
    display: flex;
    letter-spacing: 2px;
    justify-content: center;
    margin: 0px;
    padding: 0px;
    color: #000;
    align-items: center;
    border: solid 2px #323A42;
}
#submitBtn:hover{
    color: #E8F0F6;
    background-color :#323A42;
}
```
**SHOW PASSWORD BUTTON**
```css
#showPswdBtn{
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0px;
    padding: 0px;
    width: 40px;
    height: 40px;
}
#showPswdBtn:hover{
  color: #E8F0F6;
  background-color: #323A42;
}
```
## 6. LISTS
```css
.tableWrapper{
    display: flex;
    width: 100%;
    margin: 0px;
    padding: 0px;
}

```
```css
.mainTableHead{
    margin: 0px;
    padding: 5px 0px;
    text-align: center;
    font-family: "Fira Sans", sans-serif;
    letter-spacing: 2px;
    border: solid #000;
}
table{
    width: 100%;
    margin: 0px;
    padding: 0px;
    border: solid #383838 2px;
    background-color: #9ca3ab;
}
/* tbody */
tbody tr td{
    border: solid #383838 2px;
    text-align: center;
    font-family: "Fira Sans", sans-serif;
    font-weight: 600;
}
/* tfoot */
tfoot{
    text-align: center;
    border: #000 solid 1px;
    letter-spacing: 2px;
    font-weight: 700;
    text-decoration: underline;
    font-family: "Fira Sans", sans-serif;
}
tbody tr:nth-child(even){ background: #fff; }
tbody tr:nth-child(odd){ background: #93A0AB; }
tfoot tr:nth-child(odd){ background: #212529; color: #f8f9fa; }
tfoot tr:nth-child(even){ background: #383838; color: #f8f9fa; }
```

## 7. LIST PANALS/DETAILS
```css
#panal{
   display: flex;
    flex-direction: column;
    width: 100%;
    margin: 0px;
    padding: 0px;
    background-color: #9E9E9E;
}
/* PANAL HEADER */
#headStack{
    display: flex;
    align-items: center;
    margin: 0px;
    padding: 0px;
    border-bottom: solid #404040 2px;
}
/* PANAL BODY */
/* PANAL FOOTER */
#footStack{
    display: flex;
    align-items: center;
    margin: 0px;
    padding: 0px;
    border-top: solid #404040 2px;
}
```
```css
.detailsLabel{}
.detailsValue{}
.dataSpan{
    display: flex;
    gap: 10px;
    margin: 0px;
    padding: 0px;
}
```

## 8. BUTTONS

Background color for buttons is based on bootstrap variant

```css
#toggleBtn{
   display: flex;
    justify-content: center;
    align-items: center;
    height: 40px;
    width: 200px;
    gap: 5px;
     font-family: "Fira Mono", monospace;
  font-weight: 700;
  border: solid 2px #323A42;
  color: #000;
  text-transform: uppercase;
}
#toggleBtn:hover{
  background-color: #323A42;
    color: #E8F0F6;
}

#toggleEditProfileBtn:active,
#toggleBtn:active,
#toggleEditPswdBtn[aria-pressed = true]{
    background-color: #323A42;
    color: #E8F0F6;
    text-decoration: underline;
}
```

## 9. ERRORS
```css
/* ERRORS */
#globalErrorBlock{
      display: flex;
    margin: 0px;
    padding: 0px;
    justify-content: center;
    width: 100%;
}
#globalErrorBlock span{
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0px;
    padding: 0px;
}
#errorMessage{
  margin: 0px;
  padding: 0px;
  font-family: "Open Sans", sans-serif;
  color: #670000;
}
#globalErrorRow{
  width: 100%;
  margin: 0px;
  padding: 0px;
}
```

## 10. ARIA

```css
/* ========================= 
Accessibility helpers 
 ARIA : Accessible Rich Internet Applications
 https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA
/* ========================= */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

```
#066072
#044350
#9E9E9E
#506B1B
#8EBD2F
#8dbdca
#338F27;
#5F7F20
#739926
#BFBFBF
#591616
#c0c0c0
#404040
#787878
#383838
```
```css
#524F19
#F5EC4C
#CCC53F
#A39E33
#767224

```
```
#941B13
#8C1A12
#C22419
#470D09
#70150F
```
```
#B39800
#E0BF00
#AB9100
#665700
#8F7900
```