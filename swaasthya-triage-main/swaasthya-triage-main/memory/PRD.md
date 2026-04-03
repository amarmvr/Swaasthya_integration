# Swaasthya — Triage Module PRD

## Overview
Production-ready clinical triage mobile module for the Swaasthya healthcare platform. Built with React Native Expo SDK 54, FastAPI backend, and MongoDB. Enables rapid patient assessment and zone prioritization for emergency medical staff.

## Architecture
- **Frontend**: React Native Expo (SDK 54), expo-router v6 for navigation
- **Backend**: FastAPI with MongoDB (Motor async driver)
- **Database**: MongoDB with 7 seeded demo patients
- **Navigation**: Stack-based with expo-router

## User Personas
- **Dr. Nikita** (Primary User): Senior Cardiologist, uses Triage module for emergency patient prioritization
- **Nurses/Paramedics**: Clinical staff who perform initial patient assessment

## Core Requirements (Static)
1. Home Dashboard with Yantram logo, module grid, stats cards
2. Triage Dashboard with real-time zone counts (Red/Yellow/Green)
3. Patient Assessment Form with complete clinical data collection
4. Triage Result screen with zone assignment and patient summary
5. Zone calculation algorithm based on vitals, symptoms, consciousness
6. Navigation from Home → Triage → Assessment → Result

## Design System
- Primary blue: `#2F6EDB`
- Background: `#F4F7FB`
- Red Zone: `#E74C3C` (Critical)
- Yellow Zone: `#F5A623` (Urgent)
- Green Zone: `#2ECC71` (Stable)
- White cards with rounded corners and soft shadows

## What's Been Implemented

### 2026-03-02 — MVP Complete
- **Home Dashboard** (`app/index.tsx`): Yantram logo, Dr. Nikita greeting, stats cards, 2x2 module grid (OPD/IPD/Triage/Emergency/OT)
- **Triage Dashboard** (`app/triage/index.tsx`): Zone status cards (Red/Yellow/Green with live counts), quick action grid, Begin Patient Triage CTA, recent activity list with timestamps
- **Assessment Form** (`app/triage/assessment.tsx`): Full clinical form - patient details, chief complaint, vital signs (BP/Pulse/Resp/Temp/SpO2), pain score 0-10, consciousness level, emergency symptoms checklist (5 items)
- **Triage Result** (`app/triage/result.tsx`): Animated zone badge, patient summary, vitals recap, assessment findings, Send to Emergency + Re-Assess buttons
- **Backend APIs**: `/api/triage/stats`, `/api/triage/recent-activity`, `/api/triage/queue`, `POST /api/triage/assess`, `PUT /api/triage/patient/{id}/send-to-emergency`
- **Zone Algorithm**: Calculates RED/YELLOW/GREEN based on SpO2, BP, pulse, temperature, respiratory rate, pain score, consciousness, and emergency symptoms
- **Demo Data**: 7 seeded patients across all zones

## Backend Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/triage/stats | Zone counts (Red/Yellow/Green) |
| GET | /api/triage/recent-activity | Last 8 triaged patients |
| GET | /api/triage/queue | Waiting patients queue |
| POST | /api/triage/assess | Submit assessment, get zone |
| PUT | /api/triage/patient/{id}/send-to-emergency | Forward patient to Emergency |

## Prioritized Backlog

### P0 (Critical - Must Have - Done ✅)
- [x] Home Dashboard with Triage tile navigation
- [x] Triage Dashboard with zone stats
- [x] Assessment Form with all clinical fields
- [x] Zone calculation algorithm
- [x] Result screen with zone display

### P1 (High Priority - Next Sprint)
- [ ] Push notifications for critical zone assignments
- [ ] Screenshot protection (expo-screen-capture)
- [ ] Patient queue management (view/filter waiting patients)
- [ ] Print/share triage summary as PDF

### P2 (Nice to Have)
- [ ] QR code patient ID scanning
- [ ] Historical triage reports with charts
- [ ] Multi-language support (Hindi, etc.)
- [ ] Offline mode with sync when connected
- [ ] Vital signs trend chart per patient

## Next Tasks
1. Add expo-screen-capture for screenshot protection
2. Implement expo-notifications for critical triage alerts
3. Build patient queue management screen
4. Add triage history/reports with analytics
