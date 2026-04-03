import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Patient,
  ProposedSurgery,
  emergencyPatients as initialEmergency,
  electivePatients as initialElective,
  proposedSurgeries as initialProposed,
  defaultChecklistItems,
} from '../data/mockData';

interface OTContextType {
  emergencyPatients: Patient[];
  electivePatients: Patient[];
  proposedSurgeries: ProposedSurgery[];
  selectedPatient: Patient | null;
  selectPatient: (id: string) => void;
  updatePatientStatus: (id: string, status: Patient['status']) => void;
  updatePatientField: (id: string, field: string, value: any) => void;
  acceptSurgery: (id: string) => void;
  rejectSurgery: (id: string, reason: string) => void;
  updateChecklist: (patientId: string, item: string, value: boolean) => void;
  updateIntraOpStep: (patientId: string, step: string, value: boolean) => void;
  completePostOp: (patientId: string, postOp: Patient['postOp']) => void;
  initializeChecklist: (patientId: string) => void;
}

const OTContext = createContext<OTContextType>({} as OTContextType);

export const useOT = () => useContext(OTContext);

export function OTProvider({ children }: { children: React.ReactNode }) {
  const [emergencyList, setEmergencyList] = useState<Patient[]>(initialEmergency);
  const [electiveList, setElectiveList] = useState<Patient[]>(initialElective);
  const [proposed, setProposed] = useState<ProposedSurgery[]>(initialProposed);
  const [selectedPatient, setSelectedPatientState] = useState<Patient | null>(null);

  const allPatients = [...emergencyList, ...electiveList];

  const selectPatient = useCallback((id: string) => {
    const patient = allPatients.find(p => p.id === id);
    if (patient) setSelectedPatientState(patient);
  }, [emergencyList, electiveList]);

  const updatePatientInList = (id: string, updater: (p: Patient) => Patient) => {
    setEmergencyList(prev => prev.map(p => p.id === id ? updater(p) : p));
    setElectiveList(prev => prev.map(p => p.id === id ? updater(p) : p));
    setSelectedPatientState(prev => prev && prev.id === id ? updater(prev) : prev);
  };

  const updatePatientStatus = (id: string, status: Patient['status']) => {
    updatePatientInList(id, p => ({ ...p, status }));
  };

  const updatePatientField = (id: string, field: string, value: any) => {
    updatePatientInList(id, p => ({ ...p, [field]: value }));
  };

  const acceptSurgery = (id: string) => {
    setProposed(prev => prev.map(s => s.id === id ? { ...s, status: 'accepted' as const } : s));
  };

  const rejectSurgery = (id: string, _reason: string) => {
    setProposed(prev => prev.map(s => s.id === id ? { ...s, status: 'rejected' as const } : s));
  };

  const updateChecklist = (patientId: string, item: string, value: boolean) => {
    updatePatientInList(patientId, p => ({
      ...p,
      checklistItems: { ...p.checklistItems, [item]: value },
    }));
  };

  const initializeChecklist = (patientId: string) => {
    updatePatientInList(patientId, p => ({
      ...p,
      checklistItems: Object.keys(p.checklistItems).length > 0
        ? p.checklistItems
        : { ...defaultChecklistItems },
    }));
  };

  const updateIntraOpStep = (patientId: string, step: string, value: boolean) => {
    updatePatientInList(patientId, p => ({
      ...p,
      intraOpSteps: { ...p.intraOpSteps, [step]: value },
    }));
  };

  const completePostOp = (patientId: string, postOp: Patient['postOp']) => {
    updatePatientInList(patientId, p => ({ ...p, postOp, status: 'completed' }));
  };

  return (
    <OTContext.Provider
      value={{
        emergencyPatients: emergencyList,
        electivePatients: electiveList,
        proposedSurgeries: proposed,
        selectedPatient,
        selectPatient,
        updatePatientStatus,
        updatePatientField,
        acceptSurgery,
        rejectSurgery,
        updateChecklist,
        updateIntraOpStep,
        completePostOp,
        initializeChecklist,
      }}
    >
      {children}
    </OTContext.Provider>
  );
}
