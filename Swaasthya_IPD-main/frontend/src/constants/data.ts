// Mock data for IPD Module
import { format, subDays, subHours } from 'date-fns';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  diagnosis: string;
  ward: string;
  bedNumber: string;
  admissionDate: string;
  status: 'Stable' | 'Critical' | 'Under Observation' | 'Improving' | 'Ready for Discharge';
  contactNumber: string;
  emergencyContact: string;
  bloodGroup: string;
  allergies: string[];
  medicalHistory: string[];
  riskFactors: string[];
  attendingDoctor: string;
  deviceConnected: boolean;
  hubId?: string;
  deviceId?: string;
}

export interface VitalRecord {
  id: string;
  patientId: string;
  timestamp: string;
  bloodPressure: { systolic: number; diastolic: number };
  pulse: number;
  respiratoryRate: number;
  temperature: number;
  spo2: number;
  source: 'manual' | 'device';
}

export interface Medication {
  id: string;
  patientId: string;
  drugName: string;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  startDate: string;
  status: 'Active' | 'Completed' | 'Discontinued';
}

export interface Procedure {
  id: string;
  patientId: string;
  name: string;
  category: string;
  notes: string;
  performedBy: string;
  timestamp: string;
  status: 'Pending' | 'Completed' | 'In Progress';
}

export interface Consultation {
  id: string;
  patientId: string;
  specialty: string;
  consultant: string;
  requestedBy: string;
  requestDate: string;
  status: 'Requested' | 'Scheduled' | 'Completed';
  notes: string;
}

export interface DailyNote {
  id: string;
  patientId: string;
  type: 'Nursing' | 'Doctor Progress' | 'Care Update';
  content: string;
  author: string;
  timestamp: string;
}

export interface Report {
  id: string;
  patientId: string;
  type: string;
  name: string;
  date: string;
  imageBase64?: string;
  status: 'Pending' | 'Completed';
}

export interface Symptom {
  id: string;
  patientId: string;
  name: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  duration: string;
  onsetDate: string;
  notes: string;
  status: 'Active' | 'Improving' | 'Resolved';
  timestamp: string;
}

export interface VentilatorSettings {
  id: string;
  patientId: string;
  mode: string;
  tidalVolume: string;
  respiratoryRate: string;
  fio2: string;
  peep: string;
  pressureSupport: string;
  peakPressure: string;
  timestamp: string;
  recordedBy: string;
}

export interface VAPChecklist {
  id: string;
  patientId: string;
  headElevation: boolean;
  sedationVacation: boolean;
  pepticUlcerProphylaxis: boolean;
  dvtProphylaxis: boolean;
  oralCare: boolean;
  subglotticSuctioning: boolean;
  timestamp: string;
  completedBy: string;
}

export interface WardReport {
  id: string;
  type: 'Lab' | 'Imaging' | 'Document';
  name: string;
  date: string;
  patientId?: string;
  patientName?: string;
  imageBase64?: string;
  status: 'Pending' | 'Completed';
}

export interface WardResource {
  id: string;
  name: string;
  category: 'Equipment' | 'Oxygen' | 'Ventilator' | 'Staff';
  available: number;
  total: number;
  status: 'Available' | 'Limited' | 'Critical';
}

// Generate mock patients
export const mockPatients: Patient[] = [
  {
    id: 'P001',
    name: 'Rajesh Kumar',
    age: 58,
    gender: 'Male',
    diagnosis: 'Acute Myocardial Infarction',
    ward: 'Cardiology Ward',
    bedNumber: 'CW-101',
    admissionDate: format(subDays(new Date(), 3), 'yyyy-MM-dd'),
    status: 'Critical',
    contactNumber: '+91 98765 43210',
    emergencyContact: '+91 98765 43211',
    bloodGroup: 'B+',
    allergies: ['Penicillin'],
    medicalHistory: ['Hypertension', 'Diabetes Type 2'],
    riskFactors: ['Smoking', 'Obesity'],
    attendingDoctor: 'Dr. Nikita',
    deviceConnected: true,
    hubId: 'HUB-001',
    deviceId: 'DEV-A1B2C3',
  },
  {
    id: 'P002',
    name: 'Priya Sharma',
    age: 34,
    gender: 'Female',
    diagnosis: 'Post-Operative Recovery (Appendectomy)',
    ward: 'General Surgery',
    bedNumber: 'GS-205',
    admissionDate: format(subDays(new Date(), 1), 'yyyy-MM-dd'),
    status: 'Stable',
    contactNumber: '+91 87654 32109',
    emergencyContact: '+91 87654 32110',
    bloodGroup: 'O+',
    allergies: [],
    medicalHistory: [],
    riskFactors: [],
    attendingDoctor: 'Dr. Anil Gupta',
    deviceConnected: false,
  },
  {
    id: 'P003',
    name: 'Mohammed Ali',
    age: 72,
    gender: 'Male',
    diagnosis: 'Pneumonia',
    ward: 'Pulmonology Ward',
    bedNumber: 'PW-302',
    admissionDate: format(subDays(new Date(), 5), 'yyyy-MM-dd'),
    status: 'Under Observation',
    contactNumber: '+91 76543 21098',
    emergencyContact: '+91 76543 21099',
    bloodGroup: 'A-',
    allergies: ['Sulfa drugs'],
    medicalHistory: ['COPD', 'Asthma'],
    riskFactors: ['Age', 'Chronic lung disease'],
    attendingDoctor: 'Dr. Sanjay Mehta',
    deviceConnected: true,
    hubId: 'HUB-002',
    deviceId: 'DEV-D4E5F6',
  },
  {
    id: 'P004',
    name: 'Anita Desai',
    age: 45,
    gender: 'Female',
    diagnosis: 'Diabetic Ketoacidosis',
    ward: 'Medicine Ward',
    bedNumber: 'MW-108',
    admissionDate: format(subDays(new Date(), 2), 'yyyy-MM-dd'),
    status: 'Improving',
    contactNumber: '+91 65432 10987',
    emergencyContact: '+91 65432 10988',
    bloodGroup: 'AB+',
    allergies: ['Aspirin'],
    medicalHistory: ['Type 1 Diabetes', 'Hypothyroidism'],
    riskFactors: ['Poor glycemic control'],
    attendingDoctor: 'Dr. Rekha Patel',
    deviceConnected: false,
  },
  {
    id: 'P005',
    name: 'Suresh Nair',
    age: 62,
    gender: 'Male',
    diagnosis: 'Hip Fracture',
    ward: 'Orthopedic Ward',
    bedNumber: 'OW-415',
    admissionDate: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    status: 'Ready for Discharge',
    contactNumber: '+91 54321 09876',
    emergencyContact: '+91 54321 09877',
    bloodGroup: 'O-',
    allergies: [],
    medicalHistory: ['Osteoporosis'],
    riskFactors: ['Fall risk'],
    attendingDoctor: 'Dr. Vikram Singh',
    deviceConnected: false,
  },
];

// Generate mock vitals for each patient
export const generateVitals = (patientId: string): VitalRecord[] => {
  const vitals: VitalRecord[] = [];
  for (let i = 0; i < 24; i++) {
    vitals.push({
      id: `V-${patientId}-${i}`,
      patientId,
      timestamp: format(subHours(new Date(), i), "yyyy-MM-dd'T'HH:mm:ss"),
      bloodPressure: {
        systolic: Math.floor(110 + Math.random() * 40),
        diastolic: Math.floor(70 + Math.random() * 20),
      },
      pulse: Math.floor(60 + Math.random() * 40),
      respiratoryRate: Math.floor(12 + Math.random() * 8),
      temperature: parseFloat((36.5 + Math.random() * 1.5).toFixed(1)),
      spo2: Math.floor(94 + Math.random() * 6),
      source: i % 3 === 0 ? 'manual' : 'device',
    });
  }
  return vitals;
};

export const DRUG_LIST = [
  { name: 'Paracetamol', doses: ['500mg', '650mg', '1g'] },
  { name: 'Amoxicillin', doses: ['250mg', '500mg'] },
  { name: 'Metformin', doses: ['500mg', '850mg', '1000mg'] },
  { name: 'Atorvastatin', doses: ['10mg', '20mg', '40mg'] },
  { name: 'Omeprazole', doses: ['20mg', '40mg'] },
  { name: 'Aspirin', doses: ['75mg', '150mg', '325mg'] },
  { name: 'Clopidogrel', doses: ['75mg'] },
  { name: 'Enoxaparin', doses: ['40mg', '60mg', '80mg'] },
  { name: 'Insulin', doses: ['4U', '6U', '8U', '10U'] },
  { name: 'Morphine', doses: ['2mg', '4mg', '10mg'] },
  { name: 'Furosemide', doses: ['20mg', '40mg', '80mg'] },
  { name: 'Amlodipine', doses: ['5mg', '10mg'] },
];

export const ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Topical', 'Inhalation', 'Rectal'];

export const FREQUENCIES = [
  'Once daily (OD)',
  'Twice daily (BD)',
  'Thrice daily (TDS)',
  'Four times daily (QID)',
  'Every 6 hours (Q6H)',
  'Every 8 hours (Q8H)',
  'Every 12 hours (Q12H)',
  'As needed (PRN)',
  'At bedtime (HS)',
];

export const DURATIONS = ['3 days', '5 days', '7 days', '10 days', '14 days', '21 days', '1 month', 'Continuous'];

export const PROCEDURE_CATEGORIES = [
  {
    name: 'General Ward Procedures',
    procedures: [
      'IV Cannulation',
      'Central Line Care',
      'Urinary Catheterization',
      'Wound Dressing',
      "Ryle's Tube Insertion",
    ],
  },
  {
    name: 'Respiratory Support',
    procedures: [
      'Oxygen Therapy',
      'Nebulization',
      'Suctioning',
      'Ventilator Management',
      'Tracheostomy Care',
    ],
  },
  {
    name: 'Nursing Procedures',
    procedures: [
      'Vital Signs Monitoring',
      'Medication Administration',
      'Patient Positioning',
      'Bed Bath',
      'VAP Prevention Checklist',
    ],
  },
];

export const SPECIALISTS = [
  'Cardiology',
  'Pulmonology',
  'Nephrology',
  'Neurology',
  'Gastroenterology',
  'Infectious Disease',
  'Surgery',
  'Orthopedics',
  'Psychiatry',
  'Nutrition',
];

export const WARD_STATS = {
  totalBeds: 120,
  occupiedBeds: 87,
  availableBeds: 33,
  criticalPatients: 8,
  pendingDischarges: 5,
};

export const SYMPTOM_LIST = [
  'Chest Pain', 'Shortness of Breath', 'Fever', 'Cough', 'Headache',
  'Nausea', 'Vomiting', 'Diarrhea', 'Abdominal Pain', 'Fatigue',
  'Dizziness', 'Weakness', 'Palpitations', 'Swelling', 'Joint Pain',
  'Back Pain', 'Rash', 'Confusion', 'Loss of Appetite', 'Weight Loss'
];

export const VENTILATOR_MODES = [
  'Volume Control (VC)',
  'Pressure Control (PC)',
  'SIMV',
  'CPAP',
  'BiPAP',
  'Pressure Support (PS)',
  'APRV'
];

export const VAP_CHECKLIST_ITEMS = [
  { key: 'headElevation', label: 'Head elevation 30-45°' },
  { key: 'sedationVacation', label: 'Daily sedation vacation' },
  { key: 'pepticUlcerProphylaxis', label: 'Peptic ulcer prophylaxis' },
  { key: 'dvtProphylaxis', label: 'DVT prophylaxis' },
  { key: 'oralCare', label: 'Oral care with chlorhexidine' },
  { key: 'subglotticSuctioning', label: 'Subglottic suctioning' },
];

export const WARD_RESOURCES: WardResource[] = [
  { id: 'R001', name: 'Cardiac Monitors', category: 'Equipment', available: 12, total: 20, status: 'Available' },
  { id: 'R002', name: 'IV Pumps', category: 'Equipment', available: 8, total: 30, status: 'Available' },
  { id: 'R003', name: 'Syringe Pumps', category: 'Equipment', available: 5, total: 25, status: 'Limited' },
  { id: 'R004', name: 'Oxygen Cylinders', category: 'Oxygen', available: 15, total: 50, status: 'Available' },
  { id: 'R005', name: 'Oxygen Concentrators', category: 'Oxygen', available: 4, total: 10, status: 'Available' },
  { id: 'R006', name: 'Portable Ventilators', category: 'Ventilator', available: 2, total: 8, status: 'Limited' },
  { id: 'R007', name: 'ICU Ventilators', category: 'Ventilator', available: 1, total: 5, status: 'Critical' },
  { id: 'R008', name: 'BiPAP Machines', category: 'Ventilator', available: 3, total: 6, status: 'Available' },
  { id: 'R009', name: 'Nurses (Day Shift)', category: 'Staff', available: 18, total: 25, status: 'Available' },
  { id: 'R010', name: 'Nurses (Night Shift)', category: 'Staff', available: 12, total: 20, status: 'Available' },
];

export const WARD_REPORTS: WardReport[] = [
  { id: 'WR001', type: 'Lab', name: 'Complete Blood Count', date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), patientId: 'P001', patientName: 'Rajesh Kumar', status: 'Completed' },
  { id: 'WR002', type: 'Lab', name: 'Liver Function Test', date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), patientId: 'P003', patientName: 'Mohammed Ali', status: 'Completed' },
  { id: 'WR003', type: 'Imaging', name: 'Chest X-Ray', date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), patientId: 'P003', patientName: 'Mohammed Ali', status: 'Completed' },
  { id: 'WR004', type: 'Imaging', name: 'CT Scan - Chest', date: format(new Date(), 'yyyy-MM-dd'), patientId: 'P001', patientName: 'Rajesh Kumar', status: 'Pending' },
  { id: 'WR005', type: 'Lab', name: 'Blood Glucose', date: format(new Date(), 'yyyy-MM-dd'), patientId: 'P004', patientName: 'Anita Desai', status: 'Completed' },
];
