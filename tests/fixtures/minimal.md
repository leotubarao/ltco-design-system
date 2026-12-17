---
version: alpha
name: Fixture mínima
colors:
  primary: "#1818E8"
  on-primary: "#FFFFFF"
  white: "#FFFFFF"
  carbon-900: "#202027"
  light-bg: "{colors.white}"
typography:
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5rem
    letterSpacing: 0em
rounded:
  md: 6px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
---

## Overview

Fixture usada nos testes.
