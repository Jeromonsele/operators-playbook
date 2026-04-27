# Operator's Playbook

Companion workbook for the AI for Operators cohort. A static, self-contained, fillable workbook that students open in any browser (mobile or desktop), type their answers into, and export as a PDF.

- **Auto-saves** every keystroke to `localStorage` (per device, per browser)
- **Save PDF** uses the browser's native print → renders a polished, designed PDF with the student's answers inline
- **Backup / Restore** exports their state as a portable JSON file so they can move between devices
- No backend, no auth, no database

## Stack
Plain HTML + CSS + a single render script. Inter Tight + JetBrains Mono via Google Fonts.

## Local
```
open index.html
```

## Deploy
Static site. Push to main → Vercel auto-deploys.
