export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  uhid: string;
  ward: string;
  diagnosis: string;
  surgeryType: string;
  treatingDoctor: string;
  isEmergency: boolean;
  requestedTime: string;
  requestedDate: string;
  status: 'pending' | 'preop' | 'pac_cleared' | 'consent_verified' | 'checklist_done' | 'scheduled' | 'in_progress' | 'completed';
  room?: string;
  avatar?: string;
  bloodGroup: string;
  allergies: string[];
  comorbidities: string[];
  medications: string[];
  lastOralIntake?: string;
  vitals: {
    bp: string;
    pulse: number;
    temperature: number;
    spo2: number;
    respiratory: number;
  };
  labReports: { name: string; date: string; type: string }[];
  asaClass?: string;
  airwayRisk?: string;
  anaesthesiaPlan?: string;
  consentStatus: 'pending' | 'uploaded' | 'verified';
  checklistItems: Record<string, boolean>;
  intraOpSteps: {
    shiftedToOT: boolean;
    anaesthesiaStarted: boolean;
    incisionTime: boolean;
    procedureInProgress: boolean;
    closure: boolean;
    completed: boolean;
  };
  postOp?: {
    recoveryStatus: string;
    transferTo: string;
    medications: string[];
    notes: string;
  };
}

export interface ProposedSurgery {
  id: string;
  patientName: string;
  avatar?: string;
  proposedDate: string;
  proposedTime: string;
  surgeryType: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export const doctorProfile = {
  name: 'Dr. Kumar',
  specialty: 'Surgeon Specialist',
  avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
};

export const todaySurgery = {
  patientName: 'John Doe',
  surgeryType: 'Neuro Surgery',
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  time: '10:30 AM',
  isEmergency: false,
};

export const emergencyPatients: Patient[] = [
  {
    id: 'E001',
    name: 'Rajesh Sharma',
    age: 55,
    gender: 'Male',
    uhid: 'UH-2024-0891',
    ward: 'Emergency',
    diagnosis: 'Acute Appendicitis with perforation',
    surgeryType: 'Emergency Appendectomy',
    treatingDoctor: 'Dr. Kumar',
    isEmergency: true,
    requestedTime: '11:00 AM',
    requestedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'pending',
    bloodGroup: 'B+',
    allergies: ['Penicillin'],
    comorbidities: ['Hypertension', 'Type 2 Diabetes'],
    medications: ['Metformin 500mg', 'Amlodipine 5mg'],
    lastOralIntake: '6 hours ago',
    vitals: { bp: '150/90', pulse: 110, temperature: 38.5, spo2: 96, respiratory: 22 },
    labReports: [
      { name: 'CBC Report', date: 'Today', type: 'PDF' },
      { name: 'Chest X-Ray', date: 'Today', type: 'JPG' },
    ],
    consentStatus: 'pending',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
  {
    id: 'E002',
    name: 'Priya Patel',
    age: 32,
    gender: 'Female',
    uhid: 'UH-2024-0902',
    ward: 'Emergency',
    diagnosis: 'Ectopic Pregnancy',
    surgeryType: 'Emergency Laparoscopy',
    treatingDoctor: 'Dr. Mehta',
    isEmergency: true,
    requestedTime: '12:30 PM',
    requestedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'preop',
    bloodGroup: 'O+',
    allergies: [],
    comorbidities: [],
    medications: [],
    lastOralIntake: '8 hours ago',
    vitals: { bp: '100/65', pulse: 105, temperature: 37.2, spo2: 98, respiratory: 18 },
    labReports: [
      { name: 'HCG Levels', date: 'Today', type: 'PDF' },
      { name: 'Ultrasound Report', date: 'Today', type: 'PDF' },
    ],
    consentStatus: 'pending',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
  {
    id: 'E003',
    name: 'Mohammed Ali',
    age: 68,
    gender: 'Male',
    uhid: 'UH-2024-0910',
    ward: 'ICU',
    diagnosis: 'Subdural Hematoma',
    surgeryType: 'Craniotomy',
    treatingDoctor: 'Dr. Reddy',
    isEmergency: true,
    requestedTime: '01:00 PM',
    requestedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'pending',
    bloodGroup: 'A-',
    allergies: ['Sulfa drugs', 'Latex'],
    comorbidities: ['Atrial Fibrillation', 'On Warfarin'],
    medications: ['Warfarin 5mg', 'Digoxin 0.25mg', 'Atorvastatin 20mg'],
    lastOralIntake: '12 hours ago',
    vitals: { bp: '170/100', pulse: 88, temperature: 37.0, spo2: 94, respiratory: 20 },
    labReports: [
      { name: 'CT Head', date: 'Today', type: 'JPG' },
      { name: 'Coagulation Profile', date: 'Today', type: 'PDF' },
      { name: 'CBC Report', date: 'Today', type: 'PDF' },
    ],
    consentStatus: 'pending',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
];

export const electivePatients: Patient[] = [
  {
    id: 'EL001',
    name: 'Anita Desai',
    age: 45,
    gender: 'Female',
    uhid: 'UH-2024-0850',
    ward: 'Ward 3A',
    diagnosis: 'Cholecystitis',
    surgeryType: 'Laparoscopic Cholecystectomy',
    treatingDoctor: 'Dr. Kumar',
    isEmergency: false,
    requestedTime: '09:00 AM',
    requestedDate: new Date(Date.now() + 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'pac_cleared',
    room: 'OT-2',
    bloodGroup: 'AB+',
    allergies: [],
    comorbidities: ['Hypothyroidism'],
    medications: ['Levothyroxine 50mcg'],
    lastOralIntake: 'NPO from midnight',
    vitals: { bp: '120/80', pulse: 76, temperature: 36.8, spo2: 99, respiratory: 16 },
    labReports: [
      { name: 'Liver Function Test', date: 'Yesterday', type: 'PDF' },
      { name: 'Ultrasound Abdomen', date: '2 days ago', type: 'JPG' },
    ],
    asaClass: 'ASA II',
    airwayRisk: 'Low',
    anaesthesiaPlan: 'General Anaesthesia',
    consentStatus: 'verified',
    checklistItems: {
      'Patient identity confirmed': true,
      'Surgical site marked': true,
      'Equipment ready': true,
      'Blood availability confirmed': true,
      'Allergy check done': true,
      'Antibiotic prophylaxis given': false,
      'Team briefing completed': false,
    },
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
  {
    id: 'EL002',
    name: 'Vikram Singh',
    age: 58,
    gender: 'Male',
    uhid: 'UH-2024-0865',
    ward: 'Ward 2B',
    diagnosis: 'Right Inguinal Hernia',
    surgeryType: 'Hernioplasty',
    treatingDoctor: 'Dr. Joshi',
    isEmergency: false,
    requestedTime: '11:30 AM',
    requestedDate: new Date(Date.now() + 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'preop',
    room: 'OT-1',
    bloodGroup: 'O+',
    allergies: ['Ibuprofen'],
    comorbidities: ['COPD', 'Smoker'],
    medications: ['Salbutamol inhaler', 'Tiotropium'],
    lastOralIntake: 'NPO from midnight',
    vitals: { bp: '135/85', pulse: 82, temperature: 36.9, spo2: 95, respiratory: 19 },
    labReports: [
      { name: 'ECG', date: 'Yesterday', type: 'PDF' },
      { name: 'PFT Report', date: '3 days ago', type: 'PDF' },
    ],
    consentStatus: 'pending',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
  {
    id: 'EL003',
    name: 'Lakshmi Iyer',
    age: 62,
    gender: 'Female',
    uhid: 'UH-2024-0878',
    ward: 'Ward 4C',
    diagnosis: 'Total Knee Replacement',
    surgeryType: 'TKR - Right Knee',
    treatingDoctor: 'Dr. Narayan',
    isEmergency: false,
    requestedTime: '02:00 PM',
    requestedDate: new Date(Date.now() + 172800000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'consent_verified',
    room: 'OT-3',
    bloodGroup: 'A+',
    allergies: [],
    comorbidities: ['Osteoarthritis', 'Hypertension'],
    medications: ['Amlodipine 5mg', 'Paracetamol PRN'],
    vitals: { bp: '140/85', pulse: 78, temperature: 36.7, spo2: 98, respiratory: 16 },
    labReports: [
      { name: 'Knee X-Ray', date: '5 days ago', type: 'JPG' },
      { name: 'Blood Group & Cross-match', date: 'Yesterday', type: 'PDF' },
    ],
    asaClass: 'ASA II',
    airwayRisk: 'Low',
    anaesthesiaPlan: 'Spinal Anaesthesia',
    consentStatus: 'verified',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
  {
    id: 'EL004',
    name: 'Suresh Reddy',
    age: 40,
    gender: 'Male',
    uhid: 'UH-2024-0885',
    ward: 'Ward 1A',
    diagnosis: 'Deviated Nasal Septum',
    surgeryType: 'Septoplasty',
    treatingDoctor: 'Dr. Gupta',
    isEmergency: false,
    requestedTime: '03:30 PM',
    requestedDate: new Date(Date.now() + 259200000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'pending',
    bloodGroup: 'B+',
    allergies: [],
    comorbidities: [],
    medications: [],
    vitals: { bp: '118/76', pulse: 72, temperature: 36.6, spo2: 99, respiratory: 15 },
    labReports: [
      { name: 'CT Paranasal Sinuses', date: '1 week ago', type: 'JPG' },
    ],
    consentStatus: 'pending',
    checklistItems: {},
    intraOpSteps: { shiftedToOT: false, anaesthesiaStarted: false, incisionTime: false, procedureInProgress: false, closure: false, completed: false },
  },
];

export const proposedSurgeries: ProposedSurgery[] = [
  {
    id: 'PS001',
    patientName: 'Ravi Kumar',
    proposedDate: new Date(Date.now() + 345600000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    proposedTime: '10:00 AM',
    surgeryType: 'Neuro Surgery',
    status: 'pending',
  },
  {
    id: 'PS002',
    patientName: 'Deepa Menon',
    proposedDate: new Date(Date.now() + 432000000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    proposedTime: '02:30 PM',
    surgeryType: 'Orthopaedic',
    status: 'pending',
  },
  {
    id: 'PS003',
    patientName: 'Arjun Nair',
    proposedDate: new Date(Date.now() + 518400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    proposedTime: '09:00 AM',
    surgeryType: 'General Surgery',
    status: 'pending',
  },
];

export const defaultChecklistItems: Record<string, boolean> = {
  'Patient identity confirmed': false,
  'Surgical site marked': false,
  'Anaesthesia machine checked': false,
  'Pulse oximeter on patient': false,
  'Known allergy reviewed': false,
  'Difficult airway risk assessed': false,
  'Blood loss risk >500ml assessed': false,
  'Blood availability confirmed': false,
  'Antibiotic prophylaxis given': false,
  'Essential imaging displayed': false,
  'Team briefing completed': false,
  'Instrument count completed': false,
};

export const allPatients: Patient[] = [...emergencyPatients, ...electivePatients];
