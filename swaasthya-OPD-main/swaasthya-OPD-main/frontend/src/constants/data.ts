// Static data for dropdowns and lists

export const DEPARTMENTS = [
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'Ophthalmology',
  'ENT',
  'Gynecology',
  'Neurology',
  'Gastroenterology',
  'Pulmonology',
  'Psychiatry',
];

export const DOCTORS = [
  'Dr. Sharma',
  'Dr. Patel',
  'Dr. Singh',
  'Dr. Kumar',
  'Dr. Gupta',
  'Dr. Verma',
  'Dr. Reddy',
  'Dr. Joshi',
  'Dr. Malhotra',
  'Dr. Kapoor',
];

export const COMMON_SYMPTOMS = [
  'Fever',
  'Headache',
  'Cough',
  'Cold',
  'Body Pain',
  'Fatigue',
  'Nausea',
  'Vomiting',
  'Diarrhea',
  'Chest Pain',
  'Shortness of Breath',
  'Dizziness',
  'Abdominal Pain',
  'Joint Pain',
  'Skin Rash',
  'Sore Throat',
  'Loss of Appetite',
  'Weight Loss',
  'Swelling',
  'Numbness',
];

export const SEVERITY_OPTIONS = ['Mild', 'Moderate', 'Severe'];

export const COMMON_MEDICATIONS = [
  'Paracetamol',
  'Ibuprofen',
  'Amoxicillin',
  'Azithromycin',
  'Omeprazole',
  'Pantoprazole',
  'Metformin',
  'Atorvastatin',
  'Amlodipine',
  'Cetirizine',
  'Montelukast',
  'Dolo 650',
  'Crocin',
  'Combiflam',
  'ORS',
];

export const ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Topical', 'Inhaled', 'Sublingual', 'Rectal'];

export const FREQUENCIES = [
  'Once daily (OD)',
  'Twice daily (BD)',
  'Thrice daily (TDS)',
  'Four times daily (QID)',
  'Every 6 hours',
  'Every 8 hours',
  'Every 12 hours',
  'As needed (SOS)',
  'Before meals',
  'After meals',
  'At bedtime',
];

export const DURATIONS = [
  '3 days',
  '5 days',
  '7 days',
  '10 days',
  '14 days',
  '1 month',
  '2 months',
  '3 months',
  'Ongoing',
];

export const PROCEDURE_CATEGORIES = [
  { id: 'general', name: 'General Procedures' },
  { id: 'respiratory', name: 'Respiratory Procedures' },
  { id: 'minor_surgical', name: 'Minor Surgical Procedures' },
];

export const GENERAL_PROCEDURES = [
  'Blood Collection',
  'IV Cannulation',
  'Urinary Catheterization',
  'NG Tube Insertion',
  'Wound Dressing',
  'Injection Administration',
];

export const RESPIRATORY_PROCEDURES = [
  'Nebulization',
  'Oxygen Therapy',
  'Peak Flow Measurement',
  'Spirometry',
  'Chest Physiotherapy',
];

export const MINOR_SURGICAL_PROCEDURES = [
  'Suturing',
  'Abscess Drainage',
  'Foreign Body Removal',
  'Nail Avulsion',
  'Skin Biopsy',
  'Cyst Excision',
];

export const WARDS = [
  'General Ward',
  'Private Ward',
  'ICU',
  'NICU',
  'PICU',
  'HDU',
  'Cardiac Ward',
  'Surgical Ward',
];

export const BEDS_BY_WARD: Record<string, string[]> = {
  'General Ward': ['GW-101', 'GW-102', 'GW-103', 'GW-104', 'GW-105'],
  'Private Ward': ['PW-201', 'PW-202', 'PW-203', 'PW-204'],
  'ICU': ['ICU-01', 'ICU-02', 'ICU-03', 'ICU-04'],
  'NICU': ['NICU-01', 'NICU-02'],
  'PICU': ['PICU-01', 'PICU-02'],
  'HDU': ['HDU-01', 'HDU-02', 'HDU-03'],
  'Cardiac Ward': ['CW-301', 'CW-302', 'CW-303'],
  'Surgical Ward': ['SW-401', 'SW-402', 'SW-403', 'SW-404'],
};

export const DEVICE_HUBS = [
  { id: 'HUB-001', name: 'Hub Alpha' },
  { id: 'HUB-002', name: 'Hub Beta' },
  { id: 'HUB-003', name: 'Hub Gamma' },
];

export const DEVICE_TYPES = [
  'Blood Pressure Monitor',
  'Pulse Oximeter',
  'ECG Monitor',
  'Temperature Sensor',
  'Glucometer',
];
