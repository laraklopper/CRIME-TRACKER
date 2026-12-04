## STYLING PACKAGES

## 1. OVERVIEW

## 2. BOOTSTRAP

### 2.1. INSTALLATION

```
npm install react-bootstrap bootstrap
```
### 2.2. BOOTSTRAP BREAKPOINTS
```
<!-- Breakpoints -->
root {
    --bs-breakpoint-xs: 0;
    --bs-breakpoint-sm: 576px;
    --bs-breakpoint-md: 768px;
    --bs-breakpoint-lg: 992px;
    --bs-breakpoint-xl: 1200px;
    --bs-breakpoint-xxl: 1400px;
}

```
### 2.3. BOOTSTRAP COLOURS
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

---

## 3. GOOGLE FONTS

Embed code in the <head> of the `[/client/public/index.html](../client/public/index.html)` file. 

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Fira+Mono:wght@400;500;700&family=Fira+Sans:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Roboto+Condensed:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
```
### 3.1. Fira Sans: CSS classes

```css
.fira-sans-thin {
  font-family: "Fira Sans", sans-serif;
  font-weight: 100;
  font-style: normal;
}

.fira-sans-extralight {
  font-family: "Fira Sans", sans-serif;
  font-weight: 200;
  font-style: normal;
}

.fira-sans-light {
  font-family: "Fira Sans", sans-serif;
  font-weight: 300;
  font-style: normal;
}

.fira-sans-regular {
  font-family: "Fira Sans", sans-serif;
  font-weight: 400;
  font-style: normal;
}

.fira-sans-medium {
  font-family: "Fira Sans", sans-serif;
  font-weight: 500;
  font-style: normal;
}

.fira-sans-semibold {
  font-family: "Fira Sans", sans-serif;
  font-weight: 600;
  font-style: normal;
}

.fira-sans-bold {
  font-family: "Fira Sans", sans-serif;
  font-weight: 700;
  font-style: normal;
}

.fira-sans-extrabold {
  font-family: "Fira Sans", sans-serif;
  font-weight: 800;
  font-style: normal;
}

.fira-sans-black {
  font-family: "Fira Sans", sans-serif;
  font-weight: 900;
  font-style: normal;
}

.fira-sans-thin-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 100;
  font-style: italic;
}

.fira-sans-extralight-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 200;
  font-style: italic;
}

.fira-sans-light-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 300;
  font-style: italic;
}

.fira-sans-regular-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 400;
  font-style: italic;
}

.fira-sans-medium-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 500;
  font-style: italic;
}

.fira-sans-semibold-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 600;
  font-style: italic;
}

.fira-sans-bold-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 700;
  font-style: italic;
}

.fira-sans-extrabold-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 800;
  font-style: italic;
}

.fira-sans-black-italic {
  font-family: "Fira Sans", sans-serif;
  font-weight: 900;
  font-style: italic;
}

```
### 3.2. Fira Mono: CSS classes

```css
.fira-mono-regular {
  font-family: "Fira Mono", monospace;
  font-weight: 400;
  font-style: normal;
}

.fira-mono-medium {
  font-family: "Fira Mono", monospace;
  font-weight: 500;
  font-style: normal;
}

.fira-mono-bold {
  font-family: "Fira Mono", monospace;
  font-weight: 700;
  font-style: normal;
}

```

### 3.3. Roboto Condensed: CSS class for a variable style

```css
/*
// <weight>: Use a value from 100 to 900
// <uniquifier>: Use a unique and descriptive class name
*/
.roboto-condensed-<uniquifier> {
  font-family: "Roboto Condensed", sans-serif;
  font-optical-sizing: auto;
  font-weight: <weight>;
  font-style: normal;
}
```
### 3.2. EB Garamond: CSS class for a variable style

```css
/*/ <weight>: Use a value from 400 to 800
 <uniquifier>: Use a unique and descriptive class name*/
.eb-garamond-<uniquifier> {
  font-family: "EB Garamond", serif;
  font-optical-sizing: auto;
  font-weight: <weight>;
  font-style: normal;
}
```
## 4. LUCIDE-REACT

Lucide provides a React component library for using icons in your applications. Each icon is available as a standalone component that renders an optimized inline SVG.

### 4.1. Installation

```bash
npm install lucide-react
```
## 4.2. Usage

```js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react'
// IMPORT ICONS FROM LUCIDE-REACT
import { UserKey } from 'lucide-react'
return{
    <div>
    <UserKey aria-hidden='true' focusable='false'/>
    </div>
}

```
### 4.3. Accesibility
Icons are used purely for decoration or visual reinforcement. Exposing decorative icons to assistive technologies can create unnecessary noise for screen reader users.
All lucide-react icons include the following Aria Attributes:

|ATTRIBUTE| PURPOSE|
|---|----|
| aria-hidden='true' ||
| focusable='false' ||

## 5. REFERENCES

- https://react-bootstrap.netlify.app/
- https://fonts.google.com/
- https://lucide.dev/guide/react/
- https://lucide.dev/guide/react/advanced/accessibility
<!-- - https://color.adobe.com/create/color-wheel
- https://www.w3schools.com/colors/colors_groups.asp -->