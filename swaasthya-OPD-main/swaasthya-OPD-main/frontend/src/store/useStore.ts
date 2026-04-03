import { create } from 'zustand';
import axios from 'axios';
import {
  Patient,
  PatientCreate,
  Symptom,
  SymptomCreate,
  Vitals,
  VitalsCreate,
  Medication,
  MedicationCreate,
  Procedure,
  ProcedureCreate,
  Consultation,
  ConsultationCreate,
  Report,
  ReportCreate,
  MedicalHistory,
  MedicalHistoryCreate,
  FollowUp,
  FollowUpCreate,
  Admission,
  AdmissionCreate,
  DevicePairing,
  DevicePairingCreate,
  DashboardStats,
} from '../types';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface StoreState {
  // Dashboard
  dashboardStats: DashboardStats;
  loadingStats: boolean;
  fetchDashboardStats: () => Promise<void>;

  // Patients
  patients: Patient[];
  currentPatient: Patient | null;
  loadingPatients: boolean;
  fetchPatients: (status?: string, search?: string) => Promise<void>;
  fetchPatient: (id: string) => Promise<void>;
  createPatient: (patient: PatientCreate) => Promise<Patient>;
  updatePatient: (id: string, updates: Partial<Patient>) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  setCurrentPatient: (patient: Patient | null) => void;

  // Symptoms
  symptoms: Symptom[];
  loadingSymptoms: boolean;
  fetchSymptoms: (patientId: string) => Promise<void>;
  createSymptom: (symptom: SymptomCreate) => Promise<void>;
  updateSymptom: (id: string, updates: Partial<Symptom>) => Promise<void>;
  deleteSymptom: (id: string) => Promise<void>;

  // Vitals
  vitals: Vitals[];
  latestVitals: Vitals | null;
  loadingVitals: boolean;
  fetchVitals: (patientId: string) => Promise<void>;
  fetchLatestVitals: (patientId: string) => Promise<void>;
  createVitals: (vitals: VitalsCreate) => Promise<void>;

  // Medications
  medications: Medication[];
  loadingMedications: boolean;
  fetchMedications: (patientId: string) => Promise<void>;
  createMedication: (medication: MedicationCreate) => Promise<void>;
  updateMedication: (id: string, updates: Partial<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;

  // Procedures
  procedures: Procedure[];
  loadingProcedures: boolean;
  fetchProcedures: (patientId: string) => Promise<void>;
  createProcedure: (procedure: ProcedureCreate) => Promise<void>;
  updateProcedure: (id: string, updates: Partial<Procedure>) => Promise<void>;
  deleteProcedure: (id: string) => Promise<void>;

  // Consultation
  consultation: Consultation | null;
  loadingConsultation: boolean;
  fetchConsultation: (patientId: string) => Promise<void>;
  createConsultation: (consultation: ConsultationCreate) => Promise<void>;
  updateConsultation: (id: string, updates: Partial<Consultation>) => Promise<void>;

  // Reports
  reports: Report[];
  loadingReports: boolean;
  fetchReports: (patientId: string) => Promise<void>;
  createReport: (report: ReportCreate) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;

  // Medical History
  medicalHistory: MedicalHistory | null;
  loadingMedicalHistory: boolean;
  fetchMedicalHistory: (patientId: string) => Promise<void>;
  saveMedicalHistory: (history: MedicalHistoryCreate) => Promise<void>;

  // Follow-ups
  followUps: FollowUp[];
  loadingFollowUps: boolean;
  fetchFollowUps: (patientId?: string) => Promise<void>;
  createFollowUp: (followUp: FollowUpCreate) => Promise<void>;
  updateFollowUp: (id: string, updates: Partial<FollowUp>) => Promise<void>;

  // Admissions
  admission: Admission | null;
  loadingAdmission: boolean;
  fetchAdmission: (patientId: string) => Promise<void>;
  createAdmission: (admission: AdmissionCreate) => Promise<void>;

  // Device Pairing
  devicePairings: DevicePairing[];
  loadingDevices: boolean;
  fetchDevicePairings: (patientId: string) => Promise<void>;
  pairDevice: (pairing: DevicePairingCreate) => Promise<void>;
  unpairDevice: (id: string) => Promise<void>;

  // Patient Actions
  dischargePatient: (patientId: string) => Promise<void>;
  sendToEmergency: (patientId: string) => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  // Dashboard
  dashboardStats: {
    todays_patients: 0,
    waiting_patients: 0,
    completed_consultations: 0,
    followups_scheduled: 0,
  },
  loadingStats: false,
  fetchDashboardStats: async () => {
    set({ loadingStats: true });
    try {
      const response = await axios.get(`${API_URL}/api/opd/dashboard`);
      set({ dashboardStats: response.data });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      set({ loadingStats: false });
    }
  },

  // Patients
  patients: [],
  currentPatient: null,
  loadingPatients: false,
  fetchPatients: async (status?: string, search?: string) => {
    set({ loadingPatients: true });
    try {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (search) params.append('search', search);
      const response = await axios.get(`${API_URL}/api/patients?${params}`);
      set({ patients: response.data });
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      set({ loadingPatients: false });
    }
  },
  fetchPatient: async (id: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/patients/${id}`);
      set({ currentPatient: response.data });
    } catch (error) {
      console.error('Error fetching patient:', error);
    }
  },
  createPatient: async (patient: PatientCreate) => {
    const response = await axios.post(`${API_URL}/api/patients`, patient);
    const newPatient = response.data;
    set((state) => ({ patients: [newPatient, ...state.patients] }));
    return newPatient;
  },
  updatePatient: async (id: string, updates: Partial<Patient>) => {
    await axios.put(`${API_URL}/api/patients/${id}`, updates);
    set((state) => ({
      patients: state.patients.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      currentPatient: state.currentPatient?.id === id ? { ...state.currentPatient, ...updates } : state.currentPatient,
    }));
  },
  deletePatient: async (id: string) => {
    await axios.delete(`${API_URL}/api/patients/${id}`);
    set((state) => ({ patients: state.patients.filter((p) => p.id !== id) }));
  },
  setCurrentPatient: (patient: Patient | null) => set({ currentPatient: patient }),

  // Symptoms
  symptoms: [],
  loadingSymptoms: false,
  fetchSymptoms: async (patientId: string) => {
    set({ loadingSymptoms: true });
    try {
      const response = await axios.get(`${API_URL}/api/symptoms/${patientId}`);
      set({ symptoms: response.data });
    } catch (error) {
      console.error('Error fetching symptoms:', error);
    } finally {
      set({ loadingSymptoms: false });
    }
  },
  createSymptom: async (symptom: SymptomCreate) => {
    const response = await axios.post(`${API_URL}/api/symptoms`, symptom);
    set((state) => ({ symptoms: [response.data, ...state.symptoms] }));
  },
  updateSymptom: async (id: string, updates: Partial<Symptom>) => {
    await axios.put(`${API_URL}/api/symptoms/${id}`, updates);
    set((state) => ({
      symptoms: state.symptoms.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  },
  deleteSymptom: async (id: string) => {
    await axios.delete(`${API_URL}/api/symptoms/${id}`);
    set((state) => ({ symptoms: state.symptoms.filter((s) => s.id !== id) }));
  },

  // Vitals
  vitals: [],
  latestVitals: null,
  loadingVitals: false,
  fetchVitals: async (patientId: string) => {
    set({ loadingVitals: true });
    try {
      const response = await axios.get(`${API_URL}/api/vitals/${patientId}`);
      set({ vitals: response.data });
    } catch (error) {
      console.error('Error fetching vitals:', error);
    } finally {
      set({ loadingVitals: false });
    }
  },
  fetchLatestVitals: async (patientId: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/vitals/${patientId}/latest`);
      set({ latestVitals: response.data });
    } catch (error) {
      console.error('Error fetching latest vitals:', error);
    }
  },
  createVitals: async (vitals: VitalsCreate) => {
    const response = await axios.post(`${API_URL}/api/vitals`, vitals);
    set((state) => ({ 
      vitals: [response.data, ...state.vitals],
      latestVitals: response.data 
    }));
  },

  // Medications
  medications: [],
  loadingMedications: false,
  fetchMedications: async (patientId: string) => {
    set({ loadingMedications: true });
    try {
      const response = await axios.get(`${API_URL}/api/medications/${patientId}`);
      set({ medications: response.data });
    } catch (error) {
      console.error('Error fetching medications:', error);
    } finally {
      set({ loadingMedications: false });
    }
  },
  createMedication: async (medication: MedicationCreate) => {
    const response = await axios.post(`${API_URL}/api/medications`, medication);
    set((state) => ({ medications: [response.data, ...state.medications] }));
  },
  updateMedication: async (id: string, updates: Partial<Medication>) => {
    await axios.put(`${API_URL}/api/medications/${id}`, updates);
    set((state) => ({
      medications: state.medications.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },
  deleteMedication: async (id: string) => {
    await axios.delete(`${API_URL}/api/medications/${id}`);
    set((state) => ({ medications: state.medications.filter((m) => m.id !== id) }));
  },

  // Procedures
  procedures: [],
  loadingProcedures: false,
  fetchProcedures: async (patientId: string) => {
    set({ loadingProcedures: true });
    try {
      const response = await axios.get(`${API_URL}/api/procedures/${patientId}`);
      set({ procedures: response.data });
    } catch (error) {
      console.error('Error fetching procedures:', error);
    } finally {
      set({ loadingProcedures: false });
    }
  },
  createProcedure: async (procedure: ProcedureCreate) => {
    const response = await axios.post(`${API_URL}/api/procedures`, procedure);
    set((state) => ({ procedures: [response.data, ...state.procedures] }));
  },
  updateProcedure: async (id: string, updates: Partial<Procedure>) => {
    await axios.put(`${API_URL}/api/procedures/${id}`, updates);
    set((state) => ({
      procedures: state.procedures.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },
  deleteProcedure: async (id: string) => {
    await axios.delete(`${API_URL}/api/procedures/${id}`);
    set((state) => ({ procedures: state.procedures.filter((p) => p.id !== id) }));
  },

  // Consultation
  consultation: null,
  loadingConsultation: false,
  fetchConsultation: async (patientId: string) => {
    set({ loadingConsultation: true });
    try {
      const response = await axios.get(`${API_URL}/api/consultations/${patientId}`);
      set({ consultation: response.data });
    } catch (error) {
      console.error('Error fetching consultation:', error);
    } finally {
      set({ loadingConsultation: false });
    }
  },
  createConsultation: async (consultation: ConsultationCreate) => {
    const response = await axios.post(`${API_URL}/api/consultations`, consultation);
    set({ consultation: response.data });
  },
  updateConsultation: async (id: string, updates: Partial<Consultation>) => {
    await axios.put(`${API_URL}/api/consultations/${id}`, updates);
    set((state) => ({
      consultation: state.consultation?.id === id ? { ...state.consultation, ...updates } : state.consultation,
    }));
  },

  // Reports
  reports: [],
  loadingReports: false,
  fetchReports: async (patientId: string) => {
    set({ loadingReports: true });
    try {
      const response = await axios.get(`${API_URL}/api/reports/${patientId}`);
      set({ reports: response.data });
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      set({ loadingReports: false });
    }
  },
  createReport: async (report: ReportCreate) => {
    const response = await axios.post(`${API_URL}/api/reports`, report);
    set((state) => ({ reports: [response.data, ...state.reports] }));
  },
  deleteReport: async (id: string) => {
    await axios.delete(`${API_URL}/api/reports/${id}`);
    set((state) => ({ reports: state.reports.filter((r) => r.id !== id) }));
  },

  // Medical History
  medicalHistory: null,
  loadingMedicalHistory: false,
  fetchMedicalHistory: async (patientId: string) => {
    set({ loadingMedicalHistory: true });
    try {
      const response = await axios.get(`${API_URL}/api/medical-history/${patientId}`);
      set({ medicalHistory: response.data });
    } catch (error) {
      console.error('Error fetching medical history:', error);
    } finally {
      set({ loadingMedicalHistory: false });
    }
  },
  saveMedicalHistory: async (history: MedicalHistoryCreate) => {
    const response = await axios.post(`${API_URL}/api/medical-history`, history);
    set({ medicalHistory: response.data });
  },

  // Follow-ups
  followUps: [],
  loadingFollowUps: false,
  fetchFollowUps: async (patientId?: string) => {
    set({ loadingFollowUps: true });
    try {
      const params = patientId ? `?patient_id=${patientId}` : '';
      const response = await axios.get(`${API_URL}/api/followups${params}`);
      set({ followUps: response.data });
    } catch (error) {
      console.error('Error fetching follow-ups:', error);
    } finally {
      set({ loadingFollowUps: false });
    }
  },
  createFollowUp: async (followUp: FollowUpCreate) => {
    const response = await axios.post(`${API_URL}/api/followups`, followUp);
    set((state) => ({ followUps: [response.data, ...state.followUps] }));
  },
  updateFollowUp: async (id: string, updates: Partial<FollowUp>) => {
    await axios.put(`${API_URL}/api/followups/${id}`, updates);
    set((state) => ({
      followUps: state.followUps.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    }));
  },

  // Admissions
  admission: null,
  loadingAdmission: false,
  fetchAdmission: async (patientId: string) => {
    set({ loadingAdmission: true });
    try {
      const response = await axios.get(`${API_URL}/api/admissions/${patientId}`);
      set({ admission: response.data });
    } catch (error) {
      console.error('Error fetching admission:', error);
    } finally {
      set({ loadingAdmission: false });
    }
  },
  createAdmission: async (admission: AdmissionCreate) => {
    const response = await axios.post(`${API_URL}/api/admissions`, admission);
    set({ admission: response.data });
  },

  // Device Pairing
  devicePairings: [],
  loadingDevices: false,
  fetchDevicePairings: async (patientId: string) => {
    set({ loadingDevices: true });
    try {
      const response = await axios.get(`${API_URL}/api/devices/${patientId}`);
      set({ devicePairings: response.data });
    } catch (error) {
      console.error('Error fetching device pairings:', error);
    } finally {
      set({ loadingDevices: false });
    }
  },
  pairDevice: async (pairing: DevicePairingCreate) => {
    const response = await axios.post(`${API_URL}/api/devices/pair`, pairing);
    set((state) => ({ devicePairings: [response.data, ...state.devicePairings] }));
  },
  unpairDevice: async (id: string) => {
    await axios.delete(`${API_URL}/api/devices/${id}`);
    set((state) => ({ devicePairings: state.devicePairings.filter((d) => d.id !== id) }));
  },

  // Patient Actions
  dischargePatient: async (patientId: string) => {
    await axios.post(`${API_URL}/api/patients/${patientId}/discharge`);
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, status: 'Completed' } : p
      ),
      currentPatient: state.currentPatient?.id === patientId
        ? { ...state.currentPatient, status: 'Completed' }
        : state.currentPatient,
    }));
  },
  sendToEmergency: async (patientId: string) => {
    await axios.post(`${API_URL}/api/patients/${patientId}/emergency`);
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, status: 'Emergency' } : p
      ),
      currentPatient: state.currentPatient?.id === patientId
        ? { ...state.currentPatient, status: 'Emergency' }
        : state.currentPatient,
    }));
  },
}));
