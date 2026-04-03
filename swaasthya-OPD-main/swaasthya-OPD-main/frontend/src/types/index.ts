// Type definitions for the OPD module

export interface Patient {
  id: string;
  patient_id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  chief_complaint: string;
  department: string;
  doctor: string;
  visit_type: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PatientCreate {
  name: string;
  age: number;
  gender: string;
  phone: string;
  chief_complaint: string;
  department: string;
  doctor: string;
  visit_type: string;
}

export interface Symptom {
  id: string;
  patient_id: string;
  name: string;
  severity: string;
  duration: string;
  notes: string;
  status: string;
  created_at: string;
}

export interface SymptomCreate {
  patient_id: string;
  name: string;
  severity: string;
  duration: string;
  notes?: string;
  status?: string;
}

export interface Vitals {
  id: string;
  patient_id: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  pulse: number | null;
  respiratory_rate: number | null;
  temperature: number | null;
  spo2: number | null;
  source: string;
  recorded_at: string;
}

export interface VitalsCreate {
  patient_id: string;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  pulse?: number;
  respiratory_rate?: number;
  temperature?: number;
  spo2?: number;
  source?: string;
}

export interface Medication {
  id: string;
  patient_id: string;
  drug_name: string;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  instructions: string;
  created_at: string;
}

export interface MedicationCreate {
  patient_id: string;
  drug_name: string;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Procedure {
  id: string;
  patient_id: string;
  name: string;
  category: string;
  notes: string;
  status: string;
  created_at: string;
  completed_at: string | null;
}

export interface ProcedureCreate {
  patient_id: string;
  name: string;
  category: string;
  notes?: string;
  status?: string;
}

export interface Consultation {
  id: string;
  patient_id: string;
  examination_findings: string;
  diagnosis: string;
  treatment_plan: string;
  created_at: string;
  updated_at: string;
}

export interface ConsultationCreate {
  patient_id: string;
  examination_findings: string;
  diagnosis: string;
  treatment_plan: string;
}

export interface Report {
  id: string;
  patient_id: string;
  title: string;
  file_type: string;
  file_data: string;
  notes: string;
  uploaded_at: string;
}

export interface ReportCreate {
  patient_id: string;
  title: string;
  file_type: string;
  file_data: string;
  notes?: string;
}

export interface MedicalHistory {
  id: string;
  patient_id: string;
  past_illnesses: string[];
  allergies: string[];
  chronic_conditions: string[];
  surgical_history: string[];
  family_history: string;
  updated_at: string;
}

export interface MedicalHistoryCreate {
  patient_id: string;
  past_illnesses?: string[];
  allergies?: string[];
  chronic_conditions?: string[];
  surgical_history?: string[];
  family_history?: string;
}

export interface FollowUp {
  id: string;
  patient_id: string;
  scheduled_date: string;
  doctor: string;
  notes: string;
  status: string;
  created_at: string;
}

export interface FollowUpCreate {
  patient_id: string;
  scheduled_date: string;
  doctor: string;
  notes?: string;
}

export interface Admission {
  id: string;
  patient_id: string;
  ward: string;
  bed: string;
  notes: string;
  admitted_at: string;
  status: string;
}

export interface AdmissionCreate {
  patient_id: string;
  ward: string;
  bed: string;
  notes?: string;
}

export interface DevicePairing {
  id: string;
  patient_id: string;
  hub_id: string;
  device_id: string;
  device_type: string;
  status: string;
  paired_at: string;
}

export interface DevicePairingCreate {
  patient_id: string;
  hub_id: string;
  device_id: string;
  device_type: string;
}

export interface DashboardStats {
  todays_patients: number;
  waiting_patients: number;
  completed_consultations: number;
  followups_scheduled: number;
}
