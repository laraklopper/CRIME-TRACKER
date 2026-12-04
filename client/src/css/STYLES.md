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
```
### 1.3. CONTAINER

**APP CONTAINER**
bootstrap `fluid` container
<Container fluid /> for width: 100% across all viewport and device sizes.
```css

#appContainer{
  display: grid;
  width: 100%;
  margin: 0px;
  padding: 10px;
}
```
**PAGE CONTAINER**
`<div>` tag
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

## 3. SECTION

```css
```

## 4. NAVIGATION BAR
```css
```

### 4.1. LAYOUT

```css
```

### 4.2. NAVIGATION LINKS

Links for different pages use the react-router-dom `<NavLink>` component
```css
```

## 5. FORMS

```css
```
### 5.1. FORM LAYOUT

### 5.2. INPUT

### 5.3. TEXT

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

## 6. LISTS
```css
```

## 7. LIST PANALS/DETAILS
```css
```

## 8. BUTTONS

Background color for buttons is based on bootstrap variant

```css
```

## 9. ERRORS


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
### 1.4. BOOTSTRAP COLOURS
```css
<!-- colours -->
    --bs-primary: #0d6efd;
    --bs-secondary: #6c757d;
    --bs-success: #198754;
    --bs-info: #0dcaf0;
    --bs-warning: #ffc107;
    --bs-danger: #dc3545;
    --bs-light: #f8f9fa;
    --bs-dark: #212529;

```

**COLOUR VARIANT SHADES**
```css
/* PRIMARY */
#0D6EFD;
#0B5DD9;
#094CB0;
#073A87;
#05295E;
```
```css
/* SECONDARY */
#6C757D;
#4D5359;
#D9ECFC;
#B6C6D4;
#93A0AB;
```
```css
/* SUCCESS */
#198754;
#13633E;
#0B3B24;
#2ADE8A;
#22B571;
```
```css
/* WARNING */
#FFC107;
#DBA607;
#B38705;
#8A6804;
#614903;
```
```css
/* INFO */
#0DCAF0;
#0AACCC;
#0889A3;
#06677A;
#044552;
```
```css
/* DANGER */
#DC3545;
#B82C3A;
#8F222D;
#661820;
#3D0F13
```
```css
/* LIGHT */
#f8f9fa;
#D4D5D6;
#ACADAD;
#838485;
#5B5B5C;
```
```css
/* DARK */
#212529;
#A7BCD1;
#8797A8;
#667380;
#454E57;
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
---