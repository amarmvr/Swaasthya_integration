import { create } from 'zustand';
import {
  Patient,
  VitalRecord,
  Medication,
  Procedure,
  Consultation,
  DailyNote,
  Report,
  Symptom,
  VentilatorSettings,
  VAPChecklist,
  WardReport,
  WardResource,
  mockPatients,
  generateVitals,
  WARD_STATS,
  WARD_RESOURCES,
  WARD_REPORTS,
} from '../constants/data';
import { format } from 'date-fns';

interface Alert {
  id: string;
  patientId: string;
  patientName: string;
  type: 'vital_abnormal' | 'device_disconnect' | 'critical_status';
  message: string;
  timestamp: string;
  dismissed: boolean;
}

interface IPDState {
  patients: Patient[];
  vitals: Record<string, VitalRecord[]>;
  medications: Record<string, Medication[]>;
  procedures: Record<string, Procedure[]>;
  consultations: Record<string, Consultation[]>;
  dailyNotes: Record<string, DailyNote[]>;
  reports: Record<string, Report[]>;
  symptoms: Record<string, Symptom[]>;
  ventilatorSettings: Record<string, VentilatorSettings[]>;
  vapChecklists: Record<string, VAPChecklist[]>;
  wardStats: typeof WARD_STATS;
  wardResources: WardResource[];
  wardReports: WardReport[];
  alerts: Alert[];

  // Patient Actions
  addPatient: (patient: Omit<Patient, 'id' | 'deviceConnected'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  removePatient: (id: string) => void;
  
  // Vital Actions
  addVital: (patientId: string, vital: Omit<VitalRecord, 'id' | 'patientId' | 'timestamp'>) => void;
  
  // Medication Actions
  addMedication: (patientId: string, medication: Omit<Medication, 'id' | 'patientId' | 'startDate' | 'status'>) => void;
  updateMedicationStatus: (patientId: string, medicationId: string, status: Medication['status']) => void;
  
  // Procedure Actions
  addProcedure: (patientId: string, procedure: Omit<Procedure, 'id' | 'patientId' | 'timestamp' | 'status'>) => void;
  updateProcedure: (patientId: string, procedureId: string, status: Procedure['status']) => void;
  
  // Consultation Actions
  addConsultation: (patientId: string, consultation: Omit<Consultation, 'id' | 'patientId' | 'requestDate' | 'status'>) => void;
  updateConsultationStatus: (patientId: string, consultId: string, status: Consultation['status']) => void;
  
  // Notes Actions
  addDailyNote: (patientId: string, note: Omit<DailyNote, 'id' | 'patientId' | 'timestamp'>) => void;
  
  // Report Actions
  addReport: (patientId: string, report: Omit<Report, 'id' | 'patientId' | 'date' | 'status'>) => void;
  addWardReport: (report: Omit<WardReport, 'id' | 'date'>) => void;
  
  // Symptom Actions
  addSymptom: (patientId: string, symptom: Omit<Symptom, 'id' | 'patientId' | 'timestamp'>) => void;
  updateSymptomStatus: (patientId: string, symptomId: string, status: Symptom['status']) => void;
  
  // Ventilator Actions
  addVentilatorSettings: (patientId: string, settings: Omit<VentilatorSettings, 'id' | 'patientId' | 'timestamp'>) => void;
  
  // VAP Checklist Actions
  addVAPChecklist: (patientId: string, checklist: Omit<VAPChecklist, 'id' | 'patientId' | 'timestamp'>) => void;
  
  // Device Actions
  connectDevice: (patientId: string, hubId: string, deviceId: string) => void;
  disconnectDevice: (patientId: string) => void;
  
  // Bed Actions
  updateBedAllocation: (patientId: string, ward: string, bedNumber: string) => void;
  
  // Status Actions
  updatePatientStatus: (patientId: string, status: Patient['status']) => void;
  
  // Transfer/Discharge Actions
  transferPatient: (patientId: string, destination: string) => void;
  dischargePatient: (patientId: string) => void;
  
  // Alert Actions
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
  dismissAlert: (alertId: string) => void;
}

export const useIPDStore = create<IPDState>((set, get) => ({
  patients: mockPatients,
  vitals: mockPatients.reduce((acc, patient) => {
    acc[patient.id] = generateVitals(patient.id);
    return acc;
  }, {} as Record<string, VitalRecord[]>),
  medications: {},
  procedures: {},
  consultations: {},
  dailyNotes: {},
  reports: {},
  symptoms: {},
  ventilatorSettings: {},
  vapChecklists: {},
  wardStats: WARD_STATS,
  wardResources: WARD_RESOURCES,
  wardReports: WARD_REPORTS,
  alerts: [],

  addPatient: (patientData) => {
    const newId = `P${String(get().patients.length + 1).padStart(3, '0')}`;
    const newPatient: Patient = {
      id: newId,
      deviceConnected: false,
      ...patientData,
    };
    set((state) => ({
      patients: [...state.patients, newPatient],
      vitals: { ...state.vitals, [newId]: [] },
      medications: { ...state.medications, [newId]: [] },
      procedures: { ...state.procedures, [newId]: [] },
      consultations: { ...state.consultations, [newId]: [] },
      dailyNotes: { ...state.dailyNotes, [newId]: [] },
      reports: { ...state.reports, [newId]: [] },
      symptoms: { ...state.symptoms, [newId]: [] },
      ventilatorSettings: { ...state.ventilatorSettings, [newId]: [] },
      vapChecklists: { ...state.vapChecklists, [newId]: [] },
      wardStats: {
        ...state.wardStats,
        occupiedBeds: state.wardStats.occupiedBeds + 1,
        availableBeds: state.wardStats.availableBeds - 1,
      },
    }));
  },

  updatePatient: (id, updates) => {
    set((state) => ({
      patients: state.patients.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  removePatient: (id) => {
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== id),
    }));
  },

  addVital: (patientId, vitalData) => {
    const newVital: VitalRecord = {
      id: `V-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      ...vitalData,
    };
    set((state) => ({
      vitals: {
        ...state.vitals,
        [patientId]: [newVital, ...(state.vitals[patientId] || [])],
      },
    }));

    // Check for abnormal vitals and create alert
    const { bloodPressure, pulse, spo2, temperature } = vitalData;
    if (
      bloodPressure.systolic > 180 ||
      bloodPressure.systolic < 90 ||
      pulse > 120 ||
      pulse < 50 ||
      spo2 < 92 ||
      temperature > 39
    ) {
      const patient = get().patients.find((p) => p.id === patientId);
      if (patient) {
        get().addAlert({
          patientId,
          patientName: patient.name,
          type: 'vital_abnormal',
          message: 'Abnormal vitals detected',
        });
      }
    }
  },

  addMedication: (patientId, medData) => {
    const newMed: Medication = {
      id: `M-${patientId}-${Date.now()}`,
      patientId,
      startDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'Active',
      ...medData,
    };
    set((state) => ({
      medications: {
        ...state.medications,
        [patientId]: [...(state.medications[patientId] || []), newMed],
      },
    }));
  },

  updateMedicationStatus: (patientId, medicationId, status) => {
    set((state) => ({
      medications: {
        ...state.medications,
        [patientId]: (state.medications[patientId] || []).map((m) =>
          m.id === medicationId ? { ...m, status } : m
        ),
      },
    }));
  },

  addProcedure: (patientId, procData) => {
    const newProc: Procedure = {
      id: `PR-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      status: 'Pending',
      ...procData,
    };
    set((state) => ({
      procedures: {
        ...state.procedures,
        [patientId]: [...(state.procedures[patientId] || []), newProc],
      },
    }));
  },

  updateProcedure: (patientId, procedureId, status) => {
    set((state) => ({
      procedures: {
        ...state.procedures,
        [patientId]: (state.procedures[patientId] || []).map((p) =>
          p.id === procedureId ? { ...p, status } : p
        ),
      },
    }));
  },

  addConsultation: (patientId, consultData) => {
    const newConsult: Consultation = {
      id: `C-${patientId}-${Date.now()}`,
      patientId,
      requestDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'Requested',
      ...consultData,
    };
    set((state) => ({
      consultations: {
        ...state.consultations,
        [patientId]: [...(state.consultations[patientId] || []), newConsult],
      },
    }));
  },

  updateConsultationStatus: (patientId, consultId, status) => {
    set((state) => ({
      consultations: {
        ...state.consultations,
        [patientId]: (state.consultations[patientId] || []).map((c) =>
          c.id === consultId ? { ...c, status } : c
        ),
      },
    }));
  },

  addDailyNote: (patientId, noteData) => {
    const newNote: DailyNote = {
      id: `N-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      ...noteData,
    };
    set((state) => ({
      dailyNotes: {
        ...state.dailyNotes,
        [patientId]: [newNote, ...(state.dailyNotes[patientId] || [])],
      },
    }));
  },

  addReport: (patientId, reportData) => {
    const newReport: Report = {
      id: `R-${patientId}-${Date.now()}`,
      patientId,
      date: format(new Date(), 'yyyy-MM-dd'),
      status: 'Completed',
      ...reportData,
    };
    set((state) => ({
      reports: {
        ...state.reports,
        [patientId]: [newReport, ...(state.reports[patientId] || [])],
      },
    }));
  },

  addWardReport: (reportData) => {
    const newReport: WardReport = {
      id: `WR-${Date.now()}`,
      date: format(new Date(), 'yyyy-MM-dd'),
      status: 'Completed',
      ...reportData,
    };
    set((state) => ({
      wardReports: [newReport, ...state.wardReports],
    }));
  },

  addSymptom: (patientId, symptomData) => {
    const newSymptom: Symptom = {
      id: `SY-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      ...symptomData,
    };
    set((state) => ({
      symptoms: {
        ...state.symptoms,
        [patientId]: [newSymptom, ...(state.symptoms[patientId] || [])],
      },
    }));
  },

  updateSymptomStatus: (patientId, symptomId, status) => {
    set((state) => ({
      symptoms: {
        ...state.symptoms,
        [patientId]: (state.symptoms[patientId] || []).map((s) =>
          s.id === symptomId ? { ...s, status } : s
        ),
      },
    }));
  },

  addVentilatorSettings: (patientId, settingsData) => {
    const newSettings: VentilatorSettings = {
      id: `VS-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      ...settingsData,
    };
    set((state) => ({
      ventilatorSettings: {
        ...state.ventilatorSettings,
        [patientId]: [newSettings, ...(state.ventilatorSettings[patientId] || [])],
      },
    }));
  },

  addVAPChecklist: (patientId, checklistData) => {
    const newChecklist: VAPChecklist = {
      id: `VAP-${patientId}-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      ...checklistData,
    };
    set((state) => ({
      vapChecklists: {
        ...state.vapChecklists,
        [patientId]: [newChecklist, ...(state.vapChecklists[patientId] || [])],
      },
    }));
  },

  connectDevice: (patientId, hubId, deviceId) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, deviceConnected: true, hubId, deviceId } : p
      ),
    }));
  },

  disconnectDevice: (patientId) => {
    const patient = get().patients.find((p) => p.id === patientId);
    if (patient) {
      get().addAlert({
        patientId,
        patientName: patient.name,
        type: 'device_disconnect',
        message: 'Device disconnected',
      });
    }
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId
          ? { ...p, deviceConnected: false, hubId: undefined, deviceId: undefined }
          : p
      ),
    }));
  },

  updateBedAllocation: (patientId, ward, bedNumber) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, ward, bedNumber } : p
      ),
    }));
  },

  updatePatientStatus: (patientId, status) => {
    const patient = get().patients.find((p) => p.id === patientId);
    if (status === 'Critical' && patient) {
      get().addAlert({
        patientId,
        patientName: patient.name,
        type: 'critical_status',
        message: 'Patient marked as critical',
      });
    }
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, status } : p
      ),
    }));
  },

  transferPatient: (patientId, destination) => {
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== patientId),
      wardStats: {
        ...state.wardStats,
        occupiedBeds: state.wardStats.occupiedBeds - 1,
        availableBeds: state.wardStats.availableBeds + 1,
      },
    }));
  },

  dischargePatient: (patientId) => {
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== patientId),
      wardStats: {
        ...state.wardStats,
        occupiedBeds: state.wardStats.occupiedBeds - 1,
        availableBeds: state.wardStats.availableBeds + 1,
        pendingDischarges: Math.max(0, state.wardStats.pendingDischarges - 1),
      },
    }));
  },

  addAlert: (alertData) => {
    const newAlert: Alert = {
      id: `AL-${Date.now()}`,
      timestamp: new Date().toISOString(),
      dismissed: false,
      ...alertData,
    };
    set((state) => ({
      alerts: [newAlert, ...state.alerts],
    }));
  },

  dismissAlert: (alertId) => {
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === alertId ? { ...a, dismissed: true } : a
      ),
    }));
  },
}));
