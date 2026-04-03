# Swaasthya — Emergency Module PRD

## Overview
Production-ready cross-platform mobile module for hospital emergency department management. Built with React Native (Expo SDK 54) following the Swaasthya design system.

## Design System
- **Primary Blue**: #2F6EDB | **Secondary Blue**: #5A9CFF | **Background**: #F4F7FB
- **Zone Colors**: Red #E74C3C, Yellow #F5A623, Green #2ECC71
- White cards, rounded corners, soft shadows, clean medical sans-serif font
- Yantram logo in header

## Architecture
- **Frontend**: React Native Expo with expo-router (file-based navigation)
- **State**: React Context + AsyncStorage (no backend)
- **Navigation**: Stack-based with expo-router

## Screens & Features

### 1. Home Dashboard (`/`)
- Greeting with doctor info, Yantram logo, notification bell, avatar
- Stats row: Today's Patients, Emergency Cases, Beds Available
- Module tiles: OPD, IPD, Triage, Emergency, OT, Pharmacy

### 2. Emergency Dashboard (`/emergency`)
- Zone overview cards (Red/Yellow/Green patient counts)
- 3 zone selection tiles with patient counts
- Department summary (total patients, critical alerts, avg wait time)
- Back to Home navigation

### 3. Zone Patient List (`/emergency/zone/[zone]`)
- Zone-specific header with color indicator
- Patient cards with: Name, ID, age/gender, chief complaint, wait time, vitals summary
- ALERT badges for critical patients
- Bottom navigation bar (Home, Dashboard)

### 4. Patient Record (`/emergency/patient/[id]`)
Multi-tab interface with 9 tabs:
- **Profile**: Demographics, zone assignment, chief complaint, status, arrival
- **Vitals**: Editable form (BP, pulse, RR, temp, SpO2) + history
- **Notes**: Symptoms/observations/clinical notes with type selection
- **Treatment**: Medications, IV fluids, treatment notes
- **Procedures**: Emergency procedure recording
- **Consultation**: Specialist consultation recording
- **Reports**: Camera capture + file upload
- **History**: Past conditions, allergies, risk factors
- **Disposition**: ICU, Ward, OT, Discharge, Transfer Out

## Alert System
- Vitals exceeding danger thresholds trigger alerts
- SpO2 < 90, Pulse > 130, BP Systolic > 190 or < 80
- ALERT badge on patient cards, haptic feedback

## Patient Status Management
- Under Evaluation, Stabilizing, Critical, Ready for Transfer, Discharged
- Status modal accessible from patient record header

## Disposition Flow
1. Select disposition option
2. Confirmation dialog
3. Patient removed from zone list
4. Return to zone screen

## Data
- 10 seed patients: 3 Red, 4 Yellow, 3 Green
- Realistic Indian medical scenarios with proper clinical data

## Technical
- Expo SDK 54, expo-router 6, React 19, TypeScript
- AsyncStorage for persistence
- expo-camera, expo-image-picker for reports
- expo-haptics for tactile feedback
- SafeAreaView for notch/status bar handling
- All interactive elements have testID attributes
