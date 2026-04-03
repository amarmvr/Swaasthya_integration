import { ZoneType } from '../theme';

export type PatientStatus = 'Under Evaluation' | 'Stabilizing' | 'Critical' | 'Ready for Transfer' | 'Discharged';

export interface Vital {
  id: string;
  timestamp: string;
  bloodPressure: string;
  pulse: string;
  respiratoryRate: string;
  temperature: string;
  spo2: string;
}

export interface Note {
  id: string;
  timestamp: string;
  type: 'symptom' | 'observation' | 'note';
  content: string;
}

export interface Treatment {
  id: string;
  timestamp: string;
  type: 'medication' | 'iv_fluid' | 'note';
  content: string;
}

export interface Procedure {
  id: string;
  timestamp: string;
  name: string;
  notes: string;
}

export interface Consultation {
  id: string;
  timestamp: string;
  specialist: string;
  notes: string;
}

export interface Report {
  id: string;
  timestamp: string;
  name: string;
  imageUri?: string;
}

export interface MedicalHistory {
  conditions: string[];
  allergies: string[];
  riskFactors: string[];
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  zone: ZoneType;
  patientId: string;
  chiefComplaint: string;
  status: PatientStatus;
  arrivalTime: string;
  vitals: Vital[];
  notes: Note[];
  treatments: Treatment[];
  procedures: Procedure[];
  consultations: Consultation[];
  reports: Report[];
  medicalHistory: MedicalHistory;
  isAlertActive: boolean;
}

const now = new Date();
const minutesAgo = (min: number) => new Date(now.getTime() - min * 60000).toISOString();

export const seedPatients: Patient[] = [
  {
    id: 'p1',
    name: 'Rajesh Kumar',
    age: 58,
    gender: 'Male',
    zone: 'red',
    patientId: 'ER-2026-0001',
    chiefComplaint: 'Severe chest pain, shortness of breath',
    status: 'Critical',
    arrivalTime: minutesAgo(45),
    vitals: [
      { id: 'v1', timestamp: minutesAgo(10), bloodPressure: '180/110', pulse: '120', respiratoryRate: '28', temperature: '38.2', spo2: '88' },
    ],
    notes: [
      { id: 'n1', timestamp: minutesAgo(40), type: 'symptom', content: 'Radiating chest pain to left arm, diaphoresis' },
    ],
    treatments: [
      { id: 't1', timestamp: minutesAgo(35), type: 'medication', content: 'Aspirin 300mg — STAT' },
      { id: 't2', timestamp: minutesAgo(30), type: 'iv_fluid', content: 'NS 500ml IV started' },
    ],
    procedures: [],
    consultations: [
      { id: 'c1', timestamp: minutesAgo(20), specialist: 'Cardiology', notes: 'ECG shows ST elevation. Possible STEMI. Cath lab alert.' },
    ],
    reports: [],
    medicalHistory: {
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      allergies: ['Penicillin'],
      riskFactors: ['Smoker — 20 pack-years', 'Family history of MI'],
    },
    isAlertActive: true,
  },
  {
    id: 'p2',
    name: 'Priya Sharma',
    age: 34,
    gender: 'Female',
    zone: 'red',
    patientId: 'ER-2026-0002',
    chiefComplaint: 'Severe allergic reaction, difficulty breathing',
    status: 'Critical',
    arrivalTime: minutesAgo(20),
    vitals: [
      { id: 'v2', timestamp: minutesAgo(15), bloodPressure: '90/60', pulse: '130', respiratoryRate: '32', temperature: '37.8', spo2: '90' },
    ],
    notes: [
      { id: 'n2', timestamp: minutesAgo(18), type: 'symptom', content: 'Anaphylaxis — swelling of tongue and throat, urticaria' },
    ],
    treatments: [
      { id: 't3', timestamp: minutesAgo(17), type: 'medication', content: 'Epinephrine 0.3mg IM — STAT' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: ['Asthma'],
      allergies: ['Shellfish', 'Ibuprofen'],
      riskFactors: ['Previous anaphylaxis episode'],
    },
    isAlertActive: true,
  },
  {
    id: 'p3',
    name: 'Amit Patel',
    age: 72,
    gender: 'Male',
    zone: 'red',
    patientId: 'ER-2026-0003',
    chiefComplaint: 'Sudden onset left-sided weakness, slurred speech',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(15),
    vitals: [
      { id: 'v3', timestamp: minutesAgo(12), bloodPressure: '200/120', pulse: '88', respiratoryRate: '20', temperature: '37.0', spo2: '95' },
    ],
    notes: [
      { id: 'n3', timestamp: minutesAgo(13), type: 'observation', content: 'Left facial droop, left arm drift. NIHSS score: 14' },
    ],
    treatments: [],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: ['Atrial fibrillation', 'Hypertension'],
      allergies: [],
      riskFactors: ['Age > 70', 'Atrial fibrillation'],
    },
    isAlertActive: true,
  },
  {
    id: 'p4',
    name: 'Sunita Devi',
    age: 45,
    gender: 'Female',
    zone: 'yellow',
    patientId: 'ER-2026-0004',
    chiefComplaint: 'Severe abdominal pain, vomiting',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(60),
    vitals: [
      { id: 'v4', timestamp: minutesAgo(50), bloodPressure: '140/90', pulse: '98', respiratoryRate: '22', temperature: '38.5', spo2: '96' },
    ],
    notes: [
      { id: 'n4', timestamp: minutesAgo(55), type: 'symptom', content: 'Right lower quadrant tenderness, guarding, rebound positive' },
    ],
    treatments: [
      { id: 't4', timestamp: minutesAgo(45), type: 'medication', content: 'Ondansetron 4mg IV' },
      { id: 't5', timestamp: minutesAgo(45), type: 'iv_fluid', content: 'RL 1000ml IV' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: ['Cholecystitis history'],
      allergies: ['Sulfonamides'],
      riskFactors: [],
    },
    isAlertActive: false,
  },
  {
    id: 'p5',
    name: 'Mohammed Ali',
    age: 28,
    gender: 'Male',
    zone: 'yellow',
    patientId: 'ER-2026-0005',
    chiefComplaint: 'Road traffic accident — limb injury',
    status: 'Stabilizing',
    arrivalTime: minutesAgo(90),
    vitals: [
      { id: 'v5', timestamp: minutesAgo(80), bloodPressure: '130/85', pulse: '100', respiratoryRate: '20', temperature: '37.2', spo2: '97' },
    ],
    notes: [
      { id: 'n5', timestamp: minutesAgo(85), type: 'observation', content: 'Open fracture right tibia, wound cleaned' },
    ],
    treatments: [
      { id: 't6', timestamp: minutesAgo(75), type: 'medication', content: 'Morphine 5mg IV for pain' },
      { id: 't7', timestamp: minutesAgo(75), type: 'medication', content: 'Tetanus toxoid IM' },
    ],
    procedures: [
      { id: 'pr1', timestamp: minutesAgo(70), name: 'Wound debridement', notes: 'Open fracture wound cleaned and debrided under local anesthesia' },
    ],
    consultations: [
      { id: 'c2', timestamp: minutesAgo(60), specialist: 'Orthopedics', notes: 'Needs surgical fixation. Plan for OR.' },
    ],
    reports: [],
    medicalHistory: {
      conditions: [],
      allergies: [],
      riskFactors: [],
    },
    isAlertActive: false,
  },
  {
    id: 'p6',
    name: 'Lakshmi Iyer',
    age: 65,
    gender: 'Female',
    zone: 'yellow',
    patientId: 'ER-2026-0006',
    chiefComplaint: 'Acute asthma exacerbation',
    status: 'Stabilizing',
    arrivalTime: minutesAgo(40),
    vitals: [
      { id: 'v6', timestamp: minutesAgo(30), bloodPressure: '150/95', pulse: '108', respiratoryRate: '26', temperature: '37.1', spo2: '92' },
    ],
    notes: [
      { id: 'n6', timestamp: minutesAgo(35), type: 'symptom', content: 'Severe wheezing bilateral, accessory muscle use, inability to speak full sentences' },
    ],
    treatments: [
      { id: 't8', timestamp: minutesAgo(33), type: 'medication', content: 'Salbutamol nebulization 5mg' },
      { id: 't9', timestamp: minutesAgo(33), type: 'medication', content: 'Hydrocortisone 200mg IV' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: ['Chronic asthma', 'COPD'],
      allergies: ['Aspirin'],
      riskFactors: ['Ex-smoker'],
    },
    isAlertActive: false,
  },
  {
    id: 'p7',
    name: 'Vikram Singh',
    age: 22,
    gender: 'Male',
    zone: 'green',
    patientId: 'ER-2026-0007',
    chiefComplaint: 'Minor laceration on forehead',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(120),
    vitals: [
      { id: 'v7', timestamp: minutesAgo(110), bloodPressure: '120/80', pulse: '76', respiratoryRate: '16', temperature: '36.8', spo2: '99' },
    ],
    notes: [
      { id: 'n7', timestamp: minutesAgo(115), type: 'observation', content: '3cm laceration on forehead, superficial, no signs of concussion' },
    ],
    treatments: [],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: [],
      allergies: [],
      riskFactors: [],
    },
    isAlertActive: false,
  },
  {
    id: 'p8',
    name: 'Ananya Gupta',
    age: 30,
    gender: 'Female',
    zone: 'green',
    patientId: 'ER-2026-0008',
    chiefComplaint: 'Mild fever, sore throat',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(150),
    vitals: [
      { id: 'v8', timestamp: minutesAgo(140), bloodPressure: '118/78', pulse: '82', respiratoryRate: '18', temperature: '38.0', spo2: '98' },
    ],
    notes: [
      { id: 'n8', timestamp: minutesAgo(145), type: 'symptom', content: 'Sore throat for 2 days, mild body aches, no rash' },
    ],
    treatments: [
      { id: 't10', timestamp: minutesAgo(130), type: 'medication', content: 'Paracetamol 650mg oral' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: [],
      allergies: ['Codeine'],
      riskFactors: [],
    },
    isAlertActive: false,
  },
  {
    id: 'p9',
    name: 'Deepak Verma',
    age: 50,
    gender: 'Male',
    zone: 'green',
    patientId: 'ER-2026-0009',
    chiefComplaint: 'Sprained ankle',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(100),
    vitals: [
      { id: 'v9', timestamp: minutesAgo(95), bloodPressure: '125/82', pulse: '78', respiratoryRate: '16', temperature: '36.9', spo2: '99' },
    ],
    notes: [
      { id: 'n9', timestamp: minutesAgo(98), type: 'observation', content: 'Swelling over right lateral malleolus, no deformity, Ottawa rules negative' },
    ],
    treatments: [
      { id: 't11', timestamp: minutesAgo(90), type: 'medication', content: 'Diclofenac 50mg oral' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: ['Mild hypertension'],
      allergies: [],
      riskFactors: [],
    },
    isAlertActive: false,
  },
  {
    id: 'p10',
    name: 'Kavita Reddy',
    age: 40,
    gender: 'Female',
    zone: 'yellow',
    patientId: 'ER-2026-0010',
    chiefComplaint: 'High-grade fever with rigors',
    status: 'Under Evaluation',
    arrivalTime: minutesAgo(55),
    vitals: [
      { id: 'v10', timestamp: minutesAgo(50), bloodPressure: '100/70', pulse: '110', respiratoryRate: '24', temperature: '39.5', spo2: '95' },
    ],
    notes: [
      { id: 'n10', timestamp: minutesAgo(52), type: 'symptom', content: 'High fever 5 days, rigors, recent travel to endemic area' },
    ],
    treatments: [
      { id: 't12', timestamp: minutesAgo(48), type: 'iv_fluid', content: 'NS 1000ml IV — running' },
    ],
    procedures: [],
    consultations: [],
    reports: [],
    medicalHistory: {
      conditions: [],
      allergies: [],
      riskFactors: ['Recent travel to malaria-endemic area'],
    },
    isAlertActive: false,
  },
];
