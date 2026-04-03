import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Patient, PatientStatus, Vital, Note, Treatment, Procedure, Consultation, Report, seedPatients } from './patients';
import { ZoneType } from '../theme';

interface StoreContextType {
  patients: Patient[];
  getPatientsByZone: (zone: ZoneType) => Patient[];
  getPatient: (id: string) => Patient | undefined;
  getZoneCounts: () => { red: number; yellow: number; green: number };
  updatePatientStatus: (id: string, status: PatientStatus) => void;
  addVital: (id: string, vital: Omit<Vital, 'id' | 'timestamp'>) => void;
  addNote: (id: string, note: Omit<Note, 'id' | 'timestamp'>) => void;
  addTreatment: (id: string, treatment: Omit<Treatment, 'id' | 'timestamp'>) => void;
  addProcedure: (id: string, procedure: Omit<Procedure, 'id' | 'timestamp'>) => void;
  addConsultation: (id: string, consultation: Omit<Consultation, 'id' | 'timestamp'>) => void;
  addReport: (id: string, report: Omit<Report, 'id' | 'timestamp'>) => void;
  disposePatient: (id: string, disposition: string) => void;
  dismissAlert: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

const STORAGE_KEY = '@swaasthya_patients';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(seedPatients);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    savePatients(patients);
  }, [patients]);

  const loadPatients = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPatients(JSON.parse(stored));
      }
    } catch {
      // Use seed data on error
    }
  };

  const savePatients = async (data: Patient[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Silent fail
    }
  };

  const getPatientsByZone = useCallback(
    (zone: ZoneType) => patients.filter((p) => p.zone === zone),
    [patients]
  );

  const getPatient = useCallback(
    (id: string) => patients.find((p) => p.id === id),
    [patients]
  );

  const getZoneCounts = useCallback(
    () => ({
      red: patients.filter((p) => p.zone === 'red').length,
      yellow: patients.filter((p) => p.zone === 'yellow').length,
      green: patients.filter((p) => p.zone === 'green').length,
    }),
    [patients]
  );

  const updatePatient = (id: string, updater: (p: Patient) => Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
  };

  const updatePatientStatus = (id: string, status: PatientStatus) => {
    updatePatient(id, (p) => ({
      ...p,
      status,
      isAlertActive: status === 'Critical' ? true : p.isAlertActive,
    }));
  };

  const addVital = (id: string, vital: Omit<Vital, 'id' | 'timestamp'>) => {
    const newVital: Vital = { ...vital, id: generateId(), timestamp: new Date().toISOString() };
    updatePatient(id, (p) => {
      const updatedP = { ...p, vitals: [newVital, ...p.vitals] };
      // Check for danger thresholds
      const spo2 = parseInt(vital.spo2);
      const pulse = parseInt(vital.pulse);
      const systolic = parseInt(vital.bloodPressure.split('/')[0]);
      if (spo2 < 90 || pulse > 130 || systolic > 190 || systolic < 80) {
        updatedP.isAlertActive = true;
        updatedP.status = 'Critical';
      }
      return updatedP;
    });
  };

  const addNote = (id: string, note: Omit<Note, 'id' | 'timestamp'>) => {
    updatePatient(id, (p) => ({
      ...p,
      notes: [{ ...note, id: generateId(), timestamp: new Date().toISOString() }, ...p.notes],
    }));
  };

  const addTreatment = (id: string, treatment: Omit<Treatment, 'id' | 'timestamp'>) => {
    updatePatient(id, (p) => ({
      ...p,
      treatments: [{ ...treatment, id: generateId(), timestamp: new Date().toISOString() }, ...p.treatments],
    }));
  };

  const addProcedure = (id: string, procedure: Omit<Procedure, 'id' | 'timestamp'>) => {
    updatePatient(id, (p) => ({
      ...p,
      procedures: [{ ...procedure, id: generateId(), timestamp: new Date().toISOString() }, ...p.procedures],
    }));
  };

  const addConsultation = (id: string, consultation: Omit<Consultation, 'id' | 'timestamp'>) => {
    updatePatient(id, (p) => ({
      ...p,
      consultations: [{ ...consultation, id: generateId(), timestamp: new Date().toISOString() }, ...p.consultations],
    }));
  };

  const addReport = (id: string, report: Omit<Report, 'id' | 'timestamp'>) => {
    updatePatient(id, (p) => ({
      ...p,
      reports: [{ ...report, id: generateId(), timestamp: new Date().toISOString() }, ...p.reports],
    }));
  };

  const disposePatient = (id: string, disposition: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  const dismissAlert = (id: string) => {
    updatePatient(id, (p) => ({ ...p, isAlertActive: false }));
  };

  return (
    <StoreContext.Provider
      value={{
        patients,
        getPatientsByZone,
        getPatient,
        getZoneCounts,
        updatePatientStatus,
        addVital,
        addNote,
        addTreatment,
        addProcedure,
        addConsultation,
        addReport,
        disposePatient,
        dismissAlert,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
