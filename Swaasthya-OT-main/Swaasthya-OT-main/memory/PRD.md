# Swaasthya — Operating Theatre (OT) Module PRD

## Overview
A production-ready cross-platform mobile application module for managing Operating Theatre workflows in a hospital setting. Built as part of the Swaasthya medical app ecosystem.

## Tech Stack
- **Framework**: React Native with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API
- **Data**: Frontend-only with in-memory mock/seed data
- **Design System**: Custom Swaasthya theme (Primary: #2F6EDB)

## Screens Implemented (11 total)

### 1. Home Dashboard (`/`)
- Swaasthya branded header with Yantram logo
- Stats cards: Today's Patients (42), Emergency Cases (3), Beds Available (18)
- Module tiles: OPD, IPD, Triage, Emergency, OT
- OT tile navigates to OT module

### 2. OT Dashboard (`/ot`)
- Greeting card with doctor name and specialty
- Today's surgery card with patient/surgery details
- Emergency Patient List tile (red accent, count badge)
- Elective Patient List tile (blue accent, count badge)
- Proposed Surgery Alerts with Accept/Reject (rejection requires reason modal)

### 3. Emergency Patient List (`/ot/emergency`)
- Priority queue of 3 emergency patients
- Patient cards with diagnosis, surgery type, status, timing
- Tap navigates to Pre-Op Assessment

### 4. Elective Patient List (`/ot/elective`)
- Scheduled queue of 4 elective patients
- Patient cards with room assignment, scheduled timing
- Tap navigates to Pre-Op Assessment

### 5. Pre-Operative Assessment (`/ot/preop`)
- Patient information (demographics, UHID, ward, treating doctor)
- Medical history (comorbidities, allergies, medications)
- Diagnosis & surgery details
- Vitals grid (BP, Pulse, Temp, SpO₂, Respiratory)
- Laboratory reports (PDF/JPG indicators)
- Fasting status (NPO)
- Proceed to PAC button

### 6. Anaesthesia Clearance - PAC (`/ot/pac`)
- ASA Classification (I-V) selection
- Airway Risk Evaluation (Low/Moderate/High)
- Anaesthesia Plan (6 options)
- Fitness for Surgery decision (Cleared/Requires Optimization/Not Fit)

### 7. Consent Verification (`/ot/consent`)
- Camera capture button for consent forms
- Upload status indicator (Pending/Uploaded/Verified)
- Retake option
- Verification step before proceeding

### 8. Pre-OT Safety Checklist (`/ot/checklist`)
- WHO Surgical Safety Checklist (12 items)
- Progress bar with completion count
- Toggle checkbox items
- All items must complete before scheduling

### 9. Surgery Scheduling (`/ot/schedule`)
- OT Room selection (OT-1 to OT-5)
- Time slot chips (15 options)
- Duration selection (30 min to 5+ hours)
- Surgical team inputs (Surgeon, Anaesthetist, Nursing)
- Blood requirement field
- Confirmation screen with schedule summary

### 10. Intra-Operative Tracking (`/ot/intraop`)
- Sequential 6-step timeline:
  1. Patient shifted to OT
  2. Anaesthesia started
  3. Incision time
  4. Procedure in progress
  5. Closure
  6. Surgery completed
- Live/Completed status indicator
- Complications, instrument count, notes fields

### 11. Post-Operative Handover (`/ot/postop`)
- Recovery Status (Stable/Critical/Guarded)
- Transfer Destination (Ward/ICU/PACU/HDU)
- Post-op medications and monitoring instructions
- Surgeon remarks
- Case completion confirmation screen

## Navigation Flow
```
Home Dashboard → (tap OT) → OT Dashboard
  → Emergency List → Pre-Op → PAC → Consent → Checklist → Schedule → Intra-Op → Post-Op → OT Dashboard
  → Elective List → Pre-Op → PAC → Consent → Checklist → Schedule → Intra-Op → Post-Op → OT Dashboard
```

## Device Features
- **Camera**: Expo Camera for consent form capture (permission requested on first use)
- **Notifications**: Expo Notifications for local alerts
- **Audio**: Expo AV for alarm sounds
- **Screenshot Protection**: Expo Screen Capture (library installed, activated in code)
- **Haptics**: Expo Haptics for vibration

## Design System
- Primary Blue: `#2F6EDB`
- Secondary Blue: `#5A9CFF`
- Background: `#F4F7FB`
- Emergency Red: `#E74C3C`
- Success Green: `#2ECC71`
- Warning Amber: `#F5A623`
- Cards: White, 12px radius, soft shadows
- 8pt spacing grid (4/8/16/24/32/48px)
- 44px minimum touch targets
- System sans-serif fonts

## Data
All data is mock/seed data in memory (no persistence):
- 3 emergency patients with full clinical data
- 4 elective patients with varying workflow states
- 3 proposed surgery requests
- Doctor profile (Dr. Kumar, Surgeon Specialist)
- Default WHO checklist items (12 items)

## Business Enhancement Suggestion
**OT Utilization Analytics Dashboard**: Add a data visualization screen showing OT room utilization rates, average surgery duration trends, and case volume by specialty. This enables hospital administrators to optimize OT scheduling, reduce idle time (typical hospitals waste 20-30% of OT capacity), and improve revenue by fitting more cases per day.
