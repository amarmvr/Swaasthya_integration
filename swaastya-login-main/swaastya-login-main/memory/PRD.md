# Swaasthya — Healthcare Mobile App PRD

## Overview
Swaasthya is a cross-platform mobile healthcare application (HIMS) built with Expo React Native. It features a secure login screen and a clinical home dashboard for healthcare professionals.

## Screens

### Screen 1: Login
- Yantram logo (uploaded brand logo) centered at top
- "SWAASTHYA" title in clinical blue (#2F6EDB)
- Medical illustration pills (Healthcare, HIMS, Clinical)
- Floating white login card with:
  - Email field with validation (red border + error text on invalid)
  - Password field with eye toggle visibility
  - "Forgot Password" link (non-functional)
  - "Keep Me Signed In" checkbox (amber accent, default checked)
  - Full-width "Continue" pill button
- **Auth**: Frontend-simulated. Valid: `doctor@swaasthya.com` / `Swaasthya@123`

### Screen 2: Home Dashboard
- Header: "Good Morning, Dr. Nikita!" + "Cardiology — Senior Cardiologist"
- Notification bell (badge count: 3) + Profile avatar (NK)
- Horizontal scrolling status cards: Today's Patients (42), Emergency Cases (3), Beds Available (18), Pending Tasks (7)
- Modules grid (2 columns): OPD, IPD, Triage, Emergency, OT
- Critical Alerts panel with emergency notifications

## Design System
- Primary: #2F6EDB (Clinical Blue)
- Accent: #F5A623 (Amber)
- Background: #F4F7FB
- Error: #E74C3C
- Module colors: Soft Blue, Green, Yellow, Red, Purple

## Technical Stack
- Expo SDK 54, React Native 0.81.5
- expo-router for file-based navigation
- expo-screen-capture for screenshot protection
- expo-camera for QR/barcode scanning capability
- expo-notifications for local notifications
- @expo/vector-icons (Ionicons, MaterialCommunityIcons)

## Device Capabilities
- Screenshot protection (preventScreenCaptureAsync)
- Camera access for QR scanning (permission-based)
- Local notifications with audible alerts
- Portrait orientation only
- Safe area support (notch, status bar, home indicator)

## Authentication
- **MOCKED**: Frontend-only simulated authentication
- No backend database integration
- Credentials hardcoded for demo purposes
