import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  Modal,
  Platform,
  Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../../src/constants/theme';
import { Header } from '../../src/components/Header';
import { useIPDStore } from '../../src/store/ipdStore';
import {
  Patient,
  VitalRecord,
  DRUG_LIST,
  ROUTES,
  FREQUENCIES,
  DURATIONS,
  PROCEDURE_CATEGORIES,
  SPECIALISTS,
  SYMPTOM_LIST,
  VENTILATOR_MODES,
  VAP_CHECKLIST_ITEMS,
} from '../../src/constants/data';
import { format, parseISO } from 'date-fns';
import { LineChart } from 'react-native-gifted-charts';

type TabType =
  | 'profile'
  | 'bed'
  | 'device'
  | 'vitals'
  | 'trends'
  | 'symptoms'
  | 'medications'
  | 'procedures'
  | 'consultation'
  | 'reports'
  | 'history'
  | 'disposition';

const TABS: { key: TabType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'profile', label: 'Profile', icon: 'person' },
  { key: 'bed', label: 'Bed', icon: 'bed' },
  { key: 'device', label: 'Device', icon: 'hardware-chip' },
  { key: 'vitals', label: 'Vitals', icon: 'pulse' },
  { key: 'trends', label: 'Trends', icon: 'trending-up' },
  { key: 'symptoms', label: 'Symptoms', icon: 'fitness' },
  { key: 'medications', label: 'Meds', icon: 'medical' },
  { key: 'procedures', label: 'Procedures', icon: 'clipboard' },
  { key: 'consultation', label: 'Consult', icon: 'people' },
  { key: 'reports', label: 'Reports', icon: 'folder' },
  { key: 'history', label: 'History', icon: 'time' },
  { key: 'disposition', label: 'Disposition', icon: 'exit' },
];

const STATUS_OPTIONS: Patient['status'][] = [
  'Stable',
  'Under Observation',
  'Critical',
  'Improving',
  'Ready for Discharge',
];

const SEVERITY_OPTIONS = ['Mild', 'Moderate', 'Severe'] as const;

export default function PatientRecord() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const {
    patients,
    vitals,
    medications,
    procedures,
    consultations,
    dailyNotes,
    reports,
    symptoms,
    ventilatorSettings,
    vapChecklists,
    addVital,
    addMedication,
    addProcedure,
    updateProcedure,
    addConsultation,
    addDailyNote,
    addReport,
    addSymptom,
    updateSymptomStatus,
    addVentilatorSettings,
    addVAPChecklist,
    connectDevice,
    disconnectDevice,
    updateBedAllocation,
    updatePatientStatus,
    transferPatient,
    dischargePatient,
  } = useIPDStore();

  const patient = patients.find((p) => p.id === id);
  const patientVitals = vitals[id as string] || [];
  const patientMedications = medications[id as string] || [];
  const patientProcedures = procedures[id as string] || [];
  const patientConsultations = consultations[id as string] || [];
  const patientNotes = dailyNotes[id as string] || [];
  const patientReports = reports[id as string] || [];
  const patientSymptoms = symptoms[id as string] || [];
  const patientVentSettings = ventilatorSettings[id as string] || [];
  const patientVAPChecklists = vapChecklists[id as string] || [];

  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'medication' | 'procedure' | 'consultation' | 'note' | 'vital' | 'symptom' | 'ventilator' | 'vap' | 'report'>('medication');

  // Form states
  const [vitalForm, setVitalForm] = useState({
    systolic: '',
    diastolic: '',
    pulse: '',
    respiratoryRate: '',
    temperature: '',
    spo2: '',
  });

  const [medicationForm, setMedicationForm] = useState({
    drugName: '',
    customDrug: '',
    dose: '',
    customDose: '',
    route: '',
    customRoute: '',
    frequency: '',
    customFrequency: '',
    duration: '',
    customDuration: '',
    instructions: '',
  });

  const [procedureForm, setProcedureForm] = useState({
    category: '',
    name: '',
    notes: '',
    performedBy: 'Dr. Nikita',
  });

  const [consultationForm, setConsultationForm] = useState({
    specialty: '',
    consultant: '',
    requestedBy: 'Dr. Nikita',
    notes: '',
  });

  const [noteForm, setNoteForm] = useState({
    type: 'Doctor Progress' as 'Nursing' | 'Doctor Progress' | 'Care Update',
    content: '',
    author: 'Dr. Nikita',
  });

  const [symptomForm, setSymptomForm] = useState({
    name: '',
    customName: '',
    severity: 'Moderate' as 'Mild' | 'Moderate' | 'Severe',
    duration: '',
    onsetDate: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    status: 'Active' as 'Active' | 'Improving' | 'Resolved',
  });

  const [ventilatorForm, setVentilatorForm] = useState({
    mode: '',
    tidalVolume: '',
    respiratoryRate: '',
    fio2: '',
    peep: '',
    pressureSupport: '',
    peakPressure: '',
    recordedBy: 'Dr. Nikita',
  });

  const [vapForm, setVapForm] = useState({
    headElevation: false,
    sedationVacation: false,
    pepticUlcerProphylaxis: false,
    dvtProphylaxis: false,
    oralCare: false,
    subglotticSuctioning: false,
    completedBy: 'Dr. Nikita',
  });

  const [reportForm, setReportForm] = useState({
    type: 'Lab',
    name: '',
  });

  const [bedForm, setBedForm] = useState({
    ward: patient?.ward || '',
    bedNumber: patient?.bedNumber || '',
  });

  const [deviceStep, setDeviceStep] = useState(0);
  const [deviceForm, setDeviceForm] = useState({
    hubId: '',
    deviceId: '',
  });

  if (!patient) {
    return (
      <View style={styles.container}>
        <Header title="Patient Not Found" showBack />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Patient not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: Patient['status']) => {
    switch (status) {
      case 'Critical': return COLORS.critical;
      case 'Stable': return COLORS.stable;
      case 'Under Observation': return COLORS.warning;
      case 'Improving': return COLORS.improving;
      case 'Ready for Discharge': return COLORS.readyForDischarge;
      default: return COLORS.gray;
    }
  };

  const handleSaveVital = () => {
    if (!vitalForm.systolic || !vitalForm.diastolic || !vitalForm.pulse) {
      Alert.alert('Error', 'Please fill in at least BP and Pulse');
      return;
    }
    addVital(patient.id, {
      bloodPressure: {
        systolic: parseInt(vitalForm.systolic),
        diastolic: parseInt(vitalForm.diastolic),
      },
      pulse: parseInt(vitalForm.pulse),
      respiratoryRate: parseInt(vitalForm.respiratoryRate) || 16,
      temperature: parseFloat(vitalForm.temperature) || 36.8,
      spo2: parseInt(vitalForm.spo2) || 98,
      source: 'manual',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setVitalForm({ systolic: '', diastolic: '', pulse: '', respiratoryRate: '', temperature: '', spo2: '' });
  };

  const handleSaveMedication = () => {
    const drugName = medicationForm.customDrug || medicationForm.drugName;
    const dose = medicationForm.customDose || medicationForm.dose;
    const route = medicationForm.customRoute || medicationForm.route;
    const frequency = medicationForm.customFrequency || medicationForm.frequency;
    const duration = medicationForm.customDuration || medicationForm.duration;

    if (!drugName || !dose || !route) {
      Alert.alert('Error', 'Please fill in Drug, Dose, and Route');
      return;
    }
    addMedication(patient.id, {
      drugName,
      dose,
      route,
      frequency: frequency || 'Once daily (OD)',
      duration: duration || '7 days',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setMedicationForm({
      drugName: '', customDrug: '', dose: '', customDose: '',
      route: '', customRoute: '', frequency: '', customFrequency: '',
      duration: '', customDuration: '', instructions: '',
    });
  };

  const handleSaveProcedure = () => {
    if (!procedureForm.name) {
      Alert.alert('Error', 'Please select a procedure');
      return;
    }
    addProcedure(patient.id, procedureForm);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setProcedureForm({ category: '', name: '', notes: '', performedBy: 'Dr. Nikita' });
  };

  const handleSaveConsultation = () => {
    if (!consultationForm.specialty) {
      Alert.alert('Error', 'Please select a specialty');
      return;
    }
    addConsultation(patient.id, consultationForm);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setConsultationForm({ specialty: '', consultant: '', requestedBy: 'Dr. Nikita', notes: '' });
  };

  const handleSaveNote = () => {
    if (!noteForm.content.trim()) {
      Alert.alert('Error', 'Please enter note content');
      return;
    }
    addDailyNote(patient.id, noteForm);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setNoteForm({ type: 'Doctor Progress', content: '', author: 'Dr. Nikita' });
  };

  const handleSaveSymptom = () => {
    const symptomName = symptomForm.customName || symptomForm.name;
    if (!symptomName) {
      Alert.alert('Error', 'Please enter symptom name');
      return;
    }
    addSymptom(patient.id, {
      name: symptomName,
      severity: symptomForm.severity,
      duration: symptomForm.duration,
      onsetDate: symptomForm.onsetDate,
      notes: symptomForm.notes,
      status: symptomForm.status,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setSymptomForm({
      name: '', customName: '', severity: 'Moderate', duration: '',
      onsetDate: format(new Date(), 'yyyy-MM-dd'), notes: '', status: 'Active',
    });
  };

  const handleSaveVentilator = () => {
    if (!ventilatorForm.mode) {
      Alert.alert('Error', 'Please select ventilator mode');
      return;
    }
    addVentilatorSettings(patient.id, ventilatorForm);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setVentilatorForm({
      mode: '', tidalVolume: '', respiratoryRate: '', fio2: '',
      peep: '', pressureSupport: '', peakPressure: '', recordedBy: 'Dr. Nikita',
    });
  };

  const handleSaveVAP = () => {
    addVAPChecklist(patient.id, vapForm);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setVapForm({
      headElevation: false, sedationVacation: false, pepticUlcerProphylaxis: false,
      dvtProphylaxis: false, oralCare: false, subglotticSuctioning: false,
      completedBy: 'Dr. Nikita',
    });
  };

  const handleSaveReport = () => {
    if (!reportForm.name) {
      Alert.alert('Error', 'Please enter report name');
      return;
    }
    addReport(patient.id, {
      type: reportForm.type,
      name: reportForm.name,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setReportForm({ type: 'Lab', name: '' });
  };

  const handleConnectDevice = () => {
    if (deviceStep < 4) {
      setDeviceStep(deviceStep + 1);
    } else {
      connectDevice(patient.id, deviceForm.hubId, deviceForm.deviceId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDeviceStep(0);
      setDeviceForm({ hubId: '', deviceId: '' });
    }
  };

  const handleUpdateBed = () => {
    if (!bedForm.ward || !bedForm.bedNumber) {
      Alert.alert('Error', 'Please fill in ward and bed number');
      return;
    }
    updateBedAllocation(patient.id, bedForm.ward, bedForm.bedNumber);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Success', 'Bed allocation updated');
  };

  const handleStatusUpdate = (status: Patient['status']) => {
    updatePatientStatus(patient.id, status);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleTransfer = (destination: string) => {
    Alert.alert(
      'Clinical Handover',
      `Transfer ${patient.name} to ${destination}?\n\nHandover summary will be generated.\nTimestamp: ${format(new Date(), 'MMM d, yyyy HH:mm')}\nStaff: Dr. Nikita`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Transfer',
          onPress: () => {
            transferPatient(patient.id, destination);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Transfer Complete', `Patient transferred to ${destination}`);
            router.replace('/patient-list');
          },
        },
      ]
    );
  };

  const handleDischarge = () => {
    Alert.alert(
      'Discharge Confirmation',
      `Discharge ${patient.name}?\n\nHandover Summary:\n• Diagnosis: ${patient.diagnosis}\n• Duration: ${patient.admissionDate} to ${format(new Date(), 'yyyy-MM-dd')}\n• Status: ${patient.status}\n\nTimestamp: ${format(new Date(), 'MMM d, yyyy HH:mm')}\nDischarging Staff: Dr. Nikita`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Discharge',
          style: 'destructive',
          onPress: () => {
            dischargePatient(patient.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Discharged', 'Patient has been discharged successfully');
            router.replace('/patient-list');
          },
        },
      ]
    );
  };

  const openModal = (type: typeof modalType) => {
    setModalType(type);
    setShowModal(true);
  };

  // Tab render functions - keeping them concise
  const renderProfileTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Demographics</Text>
        {[
          ['Name', patient.name],
          ['Patient ID', patient.id],
          ['Age / Gender', `${patient.age} years / ${patient.gender}`],
          ['Blood Group', patient.bloodGroup],
          ['Contact', patient.contactNumber],
          ['Emergency Contact', patient.emergencyContact],
        ].map(([label, value]) => (
          <View key={label} style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Admission Details</Text>
        {[
          ['Admission Date', patient.admissionDate],
          ['Ward', patient.ward],
          ['Bed Number', patient.bedNumber],
          ['Attending Doctor', patient.attendingDoctor],
        ].map(([label, value]) => (
          <View key={label} style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Diagnosis</Text>
        <Text style={styles.diagnosisText}>{patient.diagnosis}</Text>
      </View>
    </View>
  );

  const renderBedTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Current Allocation</Text>
        <View style={styles.bedInfo}>
          <View style={styles.bedIcon}>
            <Ionicons name="bed" size={40} color={COLORS.primary} />
          </View>
          <Text style={styles.bedNumber}>{patient.bedNumber}</Text>
          <Text style={styles.wardName}>{patient.ward}</Text>
        </View>
      </View>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Reassign Bed</Text>
        <Text style={styles.inputLabel}>Ward</Text>
        <TextInput
          style={styles.input}
          value={bedForm.ward}
          onChangeText={(text) => setBedForm({ ...bedForm, ward: text })}
          placeholder="Enter ward name"
        />
        <Text style={styles.inputLabel}>Bed Number</Text>
        <TextInput
          style={styles.input}
          value={bedForm.bedNumber}
          onChangeText={(text) => setBedForm({ ...bedForm, bedNumber: text })}
          placeholder="Enter bed number"
        />
        <TouchableOpacity style={styles.primaryButton} onPress={handleUpdateBed}>
          <Text style={styles.primaryButtonText}>Update Bed Allocation</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDeviceTab = () => (
    <View style={styles.tabContent}>
      {patient.deviceConnected ? (
        <View style={[styles.card, SHADOWS.md]}>
          <View style={styles.deviceConnected}>
            <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
            <Text style={styles.deviceTitle}>Device Connected</Text>
            <Text style={styles.deviceInfo}>HUB ID: {patient.hubId}</Text>
            <Text style={styles.deviceInfo}>Device ID: {patient.deviceId}</Text>
          </View>
          <TouchableOpacity
            style={[styles.dangerButton, { marginTop: SPACING.md }]}
            onPress={() => disconnectDevice(patient.id)}
          >
            <Text style={styles.dangerButtonText}>Disconnect Device</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.card, SHADOWS.md]}>
          <Text style={styles.cardTitle}>Device Integration</Text>
          <View style={styles.stepIndicator}>
            {[1, 2, 3, 4, 5].map((step) => (
              <View key={step} style={[styles.step, deviceStep >= step - 1 && styles.stepActive]}>
                <Text style={[styles.stepText, deviceStep >= step - 1 && styles.stepTextActive]}>{step}</Text>
              </View>
            ))}
          </View>
          <View style={styles.stepContent}>
            {deviceStep === 0 && (
              <>
                <Ionicons name="cube-outline" size={48} color={COLORS.primary} />
                <Text style={styles.stepTitle}>Step 1: Select HUB</Text>
                <TextInput
                  style={[styles.input, { width: '100%' }]}
                  value={deviceForm.hubId}
                  onChangeText={(text) => setDeviceForm({ ...deviceForm, hubId: text })}
                  placeholder="Enter HUB ID (e.g., HUB-001)"
                />
              </>
            )}
            {deviceStep === 1 && (
              <>
                <Ionicons name="qr-code-outline" size={48} color={COLORS.primary} />
                <Text style={styles.stepTitle}>Step 2: Scan Device QR</Text>
                <TextInput
                  style={[styles.input, { width: '100%' }]}
                  value={deviceForm.deviceId}
                  onChangeText={(text) => setDeviceForm({ ...deviceForm, deviceId: text })}
                  placeholder="Enter Device ID (or scan QR)"
                />
              </>
            )}
            {deviceStep === 2 && (
              <>
                <Ionicons name="link-outline" size={48} color={COLORS.primary} />
                <Text style={styles.stepTitle}>Step 3: Connect Device to HUB</Text>
                <Text style={styles.stepDescription}>Connecting {deviceForm.deviceId} to {deviceForm.hubId}...</Text>
              </>
            )}
            {deviceStep === 3 && (
              <>
                <Ionicons name="person-add-outline" size={48} color={COLORS.primary} />
                <Text style={styles.stepTitle}>Step 4: Link Device to Patient</Text>
                <Text style={styles.stepDescription}>Linking device to {patient.name}</Text>
              </>
            )}
            {deviceStep === 4 && (
              <>
                <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
                <Text style={styles.stepTitle}>Step 5: Confirm Connection</Text>
                <Text style={styles.stepDescription}>Device ready to transmit vitals</Text>
              </>
            )}
          </View>
          <TouchableOpacity style={styles.primaryButton} onPress={handleConnectDevice}>
            <Text style={styles.primaryButtonText}>{deviceStep === 4 ? 'Complete Setup' : 'Next Step'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderVitalsTab = () => {
    const latestVital = patientVitals[0];
    return (
      <View style={styles.tabContent}>
        <View style={[styles.card, SHADOWS.md]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Current Vitals</Text>
            <TouchableOpacity onPress={() => openModal('vital')}>
              <Ionicons name="add-circle" size={28} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          {latestVital ? (
            <>
              <View style={styles.vitalsGrid}>
                {[
                  ['Blood Pressure', `${latestVital.bloodPressure.systolic}/${latestVital.bloodPressure.diastolic}`, 'mmHg'],
                  ['Pulse', latestVital.pulse.toString(), 'bpm'],
                  ['Respiratory Rate', latestVital.respiratoryRate.toString(), 'breaths/min'],
                  ['Temperature', latestVital.temperature.toString(), '°C'],
                  ['SpO₂', latestVital.spo2.toString(), '%'],
                ].map(([label, value, unit]) => (
                  <View key={label} style={styles.vitalItem}>
                    <Text style={styles.vitalLabel}>{label}</Text>
                    <Text style={styles.vitalValue}>{value}</Text>
                    <Text style={styles.vitalUnit}>{unit}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.vitalTimestamp}>
                Last updated: {format(parseISO(latestVital.timestamp), 'MMM d, yyyy HH:mm')} ({latestVital.source})
              </Text>
            </>
          ) : (
            <Text style={styles.emptyText}>No vitals recorded</Text>
          )}
        </View>
        <View style={[styles.card, SHADOWS.md]}>
          <Text style={styles.cardTitle}>Vitals Log</Text>
          {patientVitals.slice(0, 10).map((vital) => (
            <View key={vital.id} style={styles.vitalLogItem}>
              <Text style={styles.vitalLogTime}>{format(parseISO(vital.timestamp), 'MMM d, HH:mm')}</Text>
              <Text style={styles.vitalLogData}>
                BP: {vital.bloodPressure.systolic}/{vital.bloodPressure.diastolic} | P: {vital.pulse} | RR: {vital.respiratoryRate} | T: {vital.temperature} | SpO₂: {vital.spo2}%
              </Text>
              <View style={[styles.sourceTag, vital.source === 'device' && styles.deviceTag]}>
                <Text style={[styles.sourceText, vital.source === 'device' && styles.deviceSourceText]}>{vital.source}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderTrendsTab = () => {
    const chartVitals = patientVitals.slice(0, 12).reverse();
    const bpData = chartVitals.map((v) => ({ value: v.bloodPressure.systolic }));
    const pulseData = chartVitals.map((v) => ({ value: v.pulse }));
    const spo2Data = chartVitals.map((v) => ({ value: v.spo2 }));
    const rrData = chartVitals.map((v) => ({ value: v.respiratoryRate }));
    const tempData = chartVitals.map((v) => ({ value: v.temperature }));

    const ChartCard = ({ title, data, color }: { title: string; data: any[]; color: string }) => (
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>{title}</Text>
        {chartVitals.length > 0 ? (
          <LineChart data={data} width={280} height={120} color={color} thickness={2} dataPointsColor={color} hideRules curved />
        ) : (
          <Text style={styles.emptyText}>No data available</Text>
        )}
      </View>
    );

    return (
      <View style={styles.tabContent}>
        <ChartCard title="Blood Pressure Trend" data={bpData} color={COLORS.primary} />
        <ChartCard title="Pulse Trend" data={pulseData} color={COLORS.warning} />
        <ChartCard title="SpO₂ Trend" data={spo2Data} color={COLORS.success} />
        <ChartCard title="Respiratory Rate Trend" data={rrData} color="#7B1FA2" />
        <ChartCard title="Temperature Trend" data={tempData} color="#F57C00" />
      </View>
    );
  };

  const renderSymptomsTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Current Symptoms</Text>
          <TouchableOpacity onPress={() => openModal('symptom')}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {patientSymptoms.length > 0 ? (
          patientSymptoms.map((symptom) => (
            <View key={symptom.id} style={styles.symptomItem}>
              <View style={styles.symptomHeader}>
                <Text style={styles.symptomName}>{symptom.name}</Text>
                <TouchableOpacity
                  style={[styles.statusBadge, { backgroundColor: symptom.status === 'Resolved' ? '#E8F5E9' : symptom.status === 'Improving' ? '#FFF3E0' : '#FFEBEE' }]}
                  onPress={() => {
                    const nextStatus = symptom.status === 'Active' ? 'Improving' : symptom.status === 'Improving' ? 'Resolved' : 'Resolved';
                    updateSymptomStatus(patient.id, symptom.id, nextStatus);
                  }}
                >
                  <Text style={[styles.statusText, { color: symptom.status === 'Resolved' ? COLORS.success : symptom.status === 'Improving' ? '#F57C00' : COLORS.critical }]}>{symptom.status}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.symptomDetails}>
                <View style={[styles.severityBadge, { backgroundColor: symptom.severity === 'Severe' ? '#FFEBEE' : symptom.severity === 'Moderate' ? '#FFF3E0' : '#E8F5E9' }]}>
                  <Text style={[styles.severityText, { color: symptom.severity === 'Severe' ? COLORS.critical : symptom.severity === 'Moderate' ? '#F57C00' : COLORS.success }]}>{symptom.severity}</Text>
                </View>
                <Text style={styles.symptomDuration}>Duration: {symptom.duration || 'Not specified'}</Text>
              </View>
              {symptom.notes && <Text style={styles.symptomNotes}>{symptom.notes}</Text>}
              <Text style={styles.symptomTimestamp}>{format(parseISO(symptom.timestamp), 'MMM d, yyyy HH:mm')}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No symptoms recorded</Text>
        )}
      </View>
    </View>
  );

  const renderMedicationsTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Medication Chart</Text>
          <TouchableOpacity onPress={() => openModal('medication')}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {patientMedications.length > 0 ? (
          patientMedications.map((med) => (
            <View key={med.id} style={styles.medicationItem}>
              <View style={styles.medicationHeader}>
                <Text style={styles.medicationName}>{med.drugName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: med.status === 'Active' ? '#E8F5E9' : '#EEEEEE' }]}>
                  <Text style={[styles.statusText, { color: med.status === 'Active' ? COLORS.success : COLORS.gray }]}>{med.status}</Text>
                </View>
              </View>
              <Text style={styles.medicationDetails}>{med.dose} | {med.route} | {med.frequency}</Text>
              <Text style={styles.medicationDuration}>Duration: {med.duration} | Started: {med.startDate}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No medications prescribed</Text>
        )}
      </View>
    </View>
  );

  const renderProceduresTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Procedures</Text>
          <TouchableOpacity onPress={() => openModal('procedure')}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {patientProcedures.length > 0 ? (
          patientProcedures.map((proc) => (
            <View key={proc.id} style={styles.procedureItem}>
              <View style={styles.procedureHeader}>
                <Text style={styles.procedureName}>{proc.name}</Text>
                <TouchableOpacity
                  style={[styles.statusBadge, { backgroundColor: proc.status === 'Completed' ? '#E8F5E9' : proc.status === 'In Progress' ? '#FFF3E0' : '#E3F2FD' }]}
                  onPress={() => {
                    const nextStatus = proc.status === 'Pending' ? 'In Progress' : 'Completed';
                    updateProcedure(patient.id, proc.id, nextStatus);
                  }}
                >
                  <Text style={[styles.statusText, { color: proc.status === 'Completed' ? COLORS.success : proc.status === 'In Progress' ? '#F57C00' : COLORS.primary }]}>{proc.status}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.procedureCategory}>{proc.category}</Text>
              {proc.notes && <Text style={styles.procedureNotes}>{proc.notes}</Text>}
              <Text style={styles.procedureTimestamp}>{format(parseISO(proc.timestamp), 'MMM d, yyyy HH:mm')} | {proc.performedBy}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No procedures recorded</Text>
        )}
      </View>

      {/* Ventilator Management */}
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Ventilator Management</Text>
          <TouchableOpacity onPress={() => openModal('ventilator')}>
            <Ionicons name="add-circle" size={28} color="#7B1FA2" />
          </TouchableOpacity>
        </View>
        {patientVentSettings.length > 0 ? (
          patientVentSettings.slice(0, 3).map((settings) => (
            <View key={settings.id} style={styles.ventItem}>
              <Text style={styles.ventMode}>{settings.mode}</Text>
              <View style={styles.ventParams}>
                {settings.tidalVolume && <Text style={styles.ventParam}>TV: {settings.tidalVolume}ml</Text>}
                {settings.respiratoryRate && <Text style={styles.ventParam}>RR: {settings.respiratoryRate}</Text>}
                {settings.fio2 && <Text style={styles.ventParam}>FiO₂: {settings.fio2}%</Text>}
                {settings.peep && <Text style={styles.ventParam}>PEEP: {settings.peep}</Text>}
              </View>
              <Text style={styles.ventTimestamp}>{format(parseISO(settings.timestamp), 'MMM d, HH:mm')}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No ventilator settings</Text>
        )}
      </View>

      {/* VAP Prevention Checklist */}
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>VAP Prevention Checklist</Text>
          <TouchableOpacity onPress={() => openModal('vap')}>
            <Ionicons name="add-circle" size={28} color="#0097A7" />
          </TouchableOpacity>
        </View>
        {patientVAPChecklists.length > 0 ? (
          patientVAPChecklists.slice(0, 2).map((checklist) => (
            <View key={checklist.id} style={styles.vapItem}>
              <Text style={styles.vapTimestamp}>{format(parseISO(checklist.timestamp), 'MMM d, HH:mm')}</Text>
              <View style={styles.vapGrid}>
                {VAP_CHECKLIST_ITEMS.map((item) => (
                  <View key={item.key} style={styles.vapCheckItem}>
                    <Ionicons name={(checklist as any)[item.key] ? 'checkmark-circle' : 'close-circle'} size={16} color={(checklist as any)[item.key] ? COLORS.success : COLORS.critical} />
                    <Text style={styles.vapCheckLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No VAP checklists</Text>
        )}
      </View>
    </View>
  );

  const renderConsultationTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Consultations</Text>
          <TouchableOpacity onPress={() => openModal('consultation')}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {patientConsultations.length > 0 ? (
          patientConsultations.map((consult) => (
            <View key={consult.id} style={styles.consultItem}>
              <View style={styles.consultHeader}>
                <Text style={styles.consultSpecialty}>{consult.specialty}</Text>
                <View style={[styles.statusBadge, { backgroundColor: consult.status === 'Completed' ? '#E8F5E9' : consult.status === 'Scheduled' ? '#FFF3E0' : '#E3F2FD' }]}>
                  <Text style={[styles.statusText, { color: consult.status === 'Completed' ? COLORS.success : consult.status === 'Scheduled' ? '#F57C00' : COLORS.primary }]}>{consult.status}</Text>
                </View>
              </View>
              <Text style={styles.consultConsultant}>Consultant: {consult.consultant || 'Pending Assignment'}</Text>
              {consult.notes && <Text style={styles.consultNotes}>{consult.notes}</Text>}
              <Text style={styles.consultTimestamp}>Requested: {consult.requestDate} by {consult.requestedBy}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No consultations requested</Text>
        )}
      </View>

      {/* Daily Notes */}
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Daily Notes</Text>
          <TouchableOpacity onPress={() => openModal('note')}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {patientNotes.length > 0 ? (
          patientNotes.slice(0, 5).map((note) => (
            <View key={note.id} style={styles.noteItem}>
              <View style={styles.noteHeader}>
                <View style={[styles.noteTypeBadge, { backgroundColor: note.type === 'Doctor Progress' ? '#E3F2FD' : note.type === 'Nursing' ? '#E8F5E9' : '#FFF3E0' }]}>
                  <Text style={[styles.noteTypeText, { color: note.type === 'Doctor Progress' ? COLORS.primary : note.type === 'Nursing' ? COLORS.success : '#F57C00' }]}>{note.type}</Text>
                </View>
                <Text style={styles.noteTimestamp}>{format(parseISO(note.timestamp), 'MMM d, HH:mm')}</Text>
              </View>
              <Text style={styles.noteContent}>{note.content}</Text>
              <Text style={styles.noteAuthor}>- {note.author}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No notes recorded</Text>
        )}
      </View>
    </View>
  );

  const renderReportsTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Investigations & Reports</Text>
          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.iconButton} onPress={() => Alert.alert('Camera', 'Camera capture for document upload')}>
              <Ionicons name="camera" size={24} color="#2E7D32" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => openModal('report')}>
              <Ionicons name="add-circle" size={28} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>
        {patientReports.length > 0 ? (
          patientReports.map((report) => (
            <TouchableOpacity key={report.id} style={styles.reportItem}>
              <Ionicons name="document" size={24} color={COLORS.primary} />
              <View style={styles.reportContent}>
                <Text style={styles.reportName}>{report.name}</Text>
                <Text style={styles.reportType}>{report.type}</Text>
                <Text style={styles.reportDate}>{report.date}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyReports}>
            <Ionicons name="folder-open-outline" size={48} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No reports uploaded</Text>
            <TouchableOpacity style={styles.uploadButton} onPress={() => openModal('report')}>
              <Ionicons name="cloud-upload-outline" size={20} color={COLORS.primary} />
              <Text style={styles.uploadButtonText}>Upload Report</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  const renderHistoryTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Past Medical History</Text>
        {patient.medicalHistory.length > 0 ? (
          patient.medicalHistory.map((condition, index) => (
            <View key={index} style={styles.historyItem}>
              <Ionicons name="medical" size={16} color={COLORS.primary} />
              <Text style={styles.historyText}>{condition}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No past medical history</Text>
        )}
      </View>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Allergies</Text>
        {patient.allergies.length > 0 ? (
          patient.allergies.map((allergy, index) => (
            <View key={index} style={styles.allergyItem}>
              <Ionicons name="warning" size={16} color={COLORS.error} />
              <Text style={styles.allergyText}>{allergy}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No known allergies</Text>
        )}
      </View>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Risk Factors</Text>
        {patient.riskFactors.length > 0 ? (
          patient.riskFactors.map((risk, index) => (
            <View key={index} style={styles.riskItem}>
              <Ionicons name="alert-circle" size={16} color={COLORS.warning} />
              <Text style={styles.riskText}>{risk}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No risk factors identified</Text>
        )}
      </View>
    </View>
  );

  const renderDispositionTab = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Current Status</Text>
        <View style={styles.currentStatus}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(patient.status) }]} />
          <Text style={styles.currentStatusText}>{patient.status}</Text>
        </View>
        <Text style={styles.statusLabel}>Update Status:</Text>
        <View style={styles.statusOptions}>
          {STATUS_OPTIONS.map((status) => (
            <TouchableOpacity
              key={status}
              style={[styles.statusOption, patient.status === status && styles.statusOptionActive, { borderColor: getStatusColor(status) }]}
              onPress={() => handleStatusUpdate(status)}
            >
              <Text style={[styles.statusOptionText, patient.status === status && { color: getStatusColor(status) }]}>{status}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.card, SHADOWS.md]}>
        <Text style={styles.cardTitle}>Transfer & Outcome</Text>
        {[
          { label: 'Transfer to ICU', icon: 'swap-horizontal', color: '#C62828', dest: 'ICU' },
          { label: 'Send to OT', icon: 'body', color: '#7B1FA2', dest: 'OT' },
          { label: 'Transfer to Another Hospital', icon: 'bus', color: '#F57C00', dest: 'Another Hospital' },
        ].map((action) => (
          <TouchableOpacity key={action.label} style={styles.actionButton} onPress={() => handleTransfer(action.dest)}>
            <Ionicons name={action.icon as any} size={24} color={action.color} />
            <Text style={styles.actionButtonText}>{action.label}</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={[styles.actionButton, styles.dischargeButton]} onPress={handleDischarge}>
          <Ionicons name="exit" size={24} color={COLORS.success} />
          <Text style={[styles.actionButtonText, { color: COLORS.success }]}>Discharge Patient</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile': return renderProfileTab();
      case 'bed': return renderBedTab();
      case 'device': return renderDeviceTab();
      case 'vitals': return renderVitalsTab();
      case 'trends': return renderTrendsTab();
      case 'symptoms': return renderSymptomsTab();
      case 'medications': return renderMedicationsTab();
      case 'procedures': return renderProceduresTab();
      case 'consultation': return renderConsultationTab();
      case 'reports': return renderReportsTab();
      case 'history': return renderHistoryTab();
      case 'disposition': return renderDispositionTab();
      default: return renderProfileTab();
    }
  };

  const renderModal = () => {
    let title = '';
    let content = null;
    let onSave = () => {};

    switch (modalType) {
      case 'vital':
        title = 'Add Vital Signs';
        onSave = handleSaveVital;
        content = (
          <>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Systolic (mmHg) *</Text>
                <TextInput style={styles.input} value={vitalForm.systolic} onChangeText={(t) => setVitalForm({ ...vitalForm, systolic: t })} keyboardType="numeric" placeholder="120" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Diastolic (mmHg) *</Text>
                <TextInput style={styles.input} value={vitalForm.diastolic} onChangeText={(t) => setVitalForm({ ...vitalForm, diastolic: t })} keyboardType="numeric" placeholder="80" />
              </View>
            </View>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Pulse (bpm) *</Text>
                <TextInput style={styles.input} value={vitalForm.pulse} onChangeText={(t) => setVitalForm({ ...vitalForm, pulse: t })} keyboardType="numeric" placeholder="72" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Resp. Rate</Text>
                <TextInput style={styles.input} value={vitalForm.respiratoryRate} onChangeText={(t) => setVitalForm({ ...vitalForm, respiratoryRate: t })} keyboardType="numeric" placeholder="16" />
              </View>
            </View>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Temp (°C)</Text>
                <TextInput style={styles.input} value={vitalForm.temperature} onChangeText={(t) => setVitalForm({ ...vitalForm, temperature: t })} keyboardType="decimal-pad" placeholder="36.8" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>SpO₂ (%)</Text>
                <TextInput style={styles.input} value={vitalForm.spo2} onChangeText={(t) => setVitalForm({ ...vitalForm, spo2: t })} keyboardType="numeric" placeholder="98" />
              </View>
            </View>
          </>
        );
        break;

      case 'symptom':
        title = 'Add Symptom';
        onSave = handleSaveSymptom;
        content = (
          <>
            <Text style={styles.inputLabel}>Symptom Name *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {SYMPTOM_LIST.map((sym) => (
                <TouchableOpacity key={sym} style={[styles.chip, symptomForm.name === sym && styles.chipActive]} onPress={() => setSymptomForm({ ...symptomForm, name: sym, customName: '' })}>
                  <Text style={[styles.chipText, symptomForm.name === sym && styles.chipTextActive]}>{sym}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Or enter custom:</Text>
            <TextInput style={styles.input} value={symptomForm.customName} onChangeText={(t) => setSymptomForm({ ...symptomForm, customName: t, name: '' })} placeholder="Enter symptom name" />
            <Text style={styles.inputLabel}>Severity *</Text>
            <View style={styles.severityRow}>
              {SEVERITY_OPTIONS.map((sev) => (
                <TouchableOpacity key={sev} style={[styles.severityChip, { backgroundColor: symptomForm.severity === sev ? (sev === 'Severe' ? '#FFEBEE' : sev === 'Moderate' ? '#FFF3E0' : '#E8F5E9') : COLORS.background }]} onPress={() => setSymptomForm({ ...symptomForm, severity: sev })}>
                  <Text style={[styles.severityChipText, { color: symptomForm.severity === sev ? (sev === 'Severe' ? COLORS.critical : sev === 'Moderate' ? '#F57C00' : COLORS.success) : COLORS.gray }]}>{sev}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.inputLabel}>Duration</Text>
            <TextInput style={styles.input} value={symptomForm.duration} onChangeText={(t) => setSymptomForm({ ...symptomForm, duration: t })} placeholder="e.g., 2 days, 1 week" />
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput style={[styles.input, styles.textArea]} value={symptomForm.notes} onChangeText={(t) => setSymptomForm({ ...symptomForm, notes: t })} placeholder="Additional notes..." multiline />
          </>
        );
        break;

      case 'medication':
        title = 'Add Medication';
        onSave = handleSaveMedication;
        content = (
          <>
            <Text style={styles.inputLabel}>Drug Name *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {DRUG_LIST.map((drug) => (
                <TouchableOpacity key={drug.name} style={[styles.chip, medicationForm.drugName === drug.name && styles.chipActive]} onPress={() => setMedicationForm({ ...medicationForm, drugName: drug.name, customDrug: '' })}>
                  <Text style={[styles.chipText, medicationForm.drugName === drug.name && styles.chipTextActive]}>{drug.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Or enter custom:</Text>
            <TextInput style={styles.input} value={medicationForm.customDrug} onChangeText={(t) => setMedicationForm({ ...medicationForm, customDrug: t, drugName: '' })} placeholder="Enter drug name" />
            <Text style={styles.inputLabel}>Dose *</Text>
            <TextInput style={styles.input} value={medicationForm.customDose || medicationForm.dose} onChangeText={(t) => setMedicationForm({ ...medicationForm, customDose: t })} placeholder="e.g., 500mg, 10ml" />
            <Text style={styles.inputLabel}>Route *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {ROUTES.map((route) => (
                <TouchableOpacity key={route} style={[styles.chip, medicationForm.route === route && styles.chipActive]} onPress={() => setMedicationForm({ ...medicationForm, route })}>
                  <Text style={[styles.chipText, medicationForm.route === route && styles.chipTextActive]}>{route}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Frequency</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {FREQUENCIES.slice(0, 5).map((freq) => (
                <TouchableOpacity key={freq} style={[styles.chip, medicationForm.frequency === freq && styles.chipActive]} onPress={() => setMedicationForm({ ...medicationForm, frequency: freq })}>
                  <Text style={[styles.chipText, medicationForm.frequency === freq && styles.chipTextActive]}>{freq}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Duration</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {DURATIONS.map((dur) => (
                <TouchableOpacity key={dur} style={[styles.chip, medicationForm.duration === dur && styles.chipActive]} onPress={() => setMedicationForm({ ...medicationForm, duration: dur })}>
                  <Text style={[styles.chipText, medicationForm.duration === dur && styles.chipTextActive]}>{dur}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Instructions (Optional)</Text>
            <TextInput style={[styles.input, styles.textArea]} value={medicationForm.instructions} onChangeText={(t) => setMedicationForm({ ...medicationForm, instructions: t })} placeholder="Special instructions..." multiline />
          </>
        );
        break;

      case 'procedure':
        title = 'Add Procedure';
        onSave = handleSaveProcedure;
        content = (
          <>
            <Text style={styles.inputLabel}>Category</Text>
            {PROCEDURE_CATEGORIES.map((cat) => (
              <TouchableOpacity key={cat.name} style={[styles.categoryButton, procedureForm.category === cat.name && styles.categoryButtonActive]} onPress={() => setProcedureForm({ ...procedureForm, category: cat.name, name: '' })}>
                <Text style={[styles.categoryButtonText, procedureForm.category === cat.name && styles.categoryButtonTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
            {procedureForm.category && (
              <>
                <Text style={styles.inputLabel}>Procedure</Text>
                <ScrollView style={{ maxHeight: 200 }}>
                  {PROCEDURE_CATEGORIES.find((c) => c.name === procedureForm.category)?.procedures.map((proc) => (
                    <TouchableOpacity key={proc} style={[styles.procedureOption, procedureForm.name === proc && styles.procedureOptionActive]} onPress={() => setProcedureForm({ ...procedureForm, name: proc })}>
                      <Text style={[styles.procedureOptionText, procedureForm.name === proc && styles.procedureOptionTextActive]}>{proc}</Text>
                      {procedureForm.name === proc && <Ionicons name="checkmark" size={20} color={COLORS.primary} />}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput style={[styles.input, styles.textArea]} value={procedureForm.notes} onChangeText={(t) => setProcedureForm({ ...procedureForm, notes: t })} placeholder="Add procedure notes..." multiline />
          </>
        );
        break;

      case 'ventilator':
        title = 'Ventilator Settings';
        onSave = handleSaveVentilator;
        content = (
          <>
            <Text style={styles.inputLabel}>Mode *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {VENTILATOR_MODES.map((mode) => (
                <TouchableOpacity key={mode} style={[styles.chip, ventilatorForm.mode === mode && styles.chipActive]} onPress={() => setVentilatorForm({ ...ventilatorForm, mode })}>
                  <Text style={[styles.chipText, ventilatorForm.mode === mode && styles.chipTextActive]}>{mode}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Tidal Volume (ml)</Text>
                <TextInput style={styles.input} value={ventilatorForm.tidalVolume} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, tidalVolume: t })} keyboardType="numeric" placeholder="450" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Respiratory Rate</Text>
                <TextInput style={styles.input} value={ventilatorForm.respiratoryRate} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, respiratoryRate: t })} keyboardType="numeric" placeholder="14" />
              </View>
            </View>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>FiO₂ (%)</Text>
                <TextInput style={styles.input} value={ventilatorForm.fio2} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, fio2: t })} keyboardType="numeric" placeholder="40" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>PEEP (cmH₂O)</Text>
                <TextInput style={styles.input} value={ventilatorForm.peep} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, peep: t })} keyboardType="numeric" placeholder="5" />
              </View>
            </View>
            <View style={styles.vitalInputRow}>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Pressure Support</Text>
                <TextInput style={styles.input} value={ventilatorForm.pressureSupport} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, pressureSupport: t })} keyboardType="numeric" placeholder="10" />
              </View>
              <View style={styles.vitalInputHalf}>
                <Text style={styles.inputLabel}>Peak Pressure</Text>
                <TextInput style={styles.input} value={ventilatorForm.peakPressure} onChangeText={(t) => setVentilatorForm({ ...ventilatorForm, peakPressure: t })} keyboardType="numeric" placeholder="25" />
              </View>
            </View>
          </>
        );
        break;

      case 'vap':
        title = 'VAP Prevention Checklist';
        onSave = handleSaveVAP;
        content = (
          <>
            {VAP_CHECKLIST_ITEMS.map((item) => (
              <View key={item.key} style={styles.vapCheckRow}>
                <Switch value={(vapForm as any)[item.key]} onValueChange={(val) => setVapForm({ ...vapForm, [item.key]: val })} trackColor={{ false: COLORS.lightGray, true: '#81C784' }} thumbColor={(vapForm as any)[item.key] ? COLORS.success : '#f4f3f4'} />
                <Text style={styles.vapCheckLabel}>{item.label}</Text>
              </View>
            ))}
          </>
        );
        break;

      case 'consultation':
        title = 'Request Consultation';
        onSave = handleSaveConsultation;
        content = (
          <>
            <Text style={styles.inputLabel}>Specialty *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {SPECIALISTS.map((spec) => (
                <TouchableOpacity key={spec} style={[styles.chip, consultationForm.specialty === spec && styles.chipActive]} onPress={() => setConsultationForm({ ...consultationForm, specialty: spec })}>
                  <Text style={[styles.chipText, consultationForm.specialty === spec && styles.chipTextActive]}>{spec}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.inputLabel}>Consultant Name (Optional)</Text>
            <TextInput style={styles.input} value={consultationForm.consultant} onChangeText={(t) => setConsultationForm({ ...consultationForm, consultant: t })} placeholder="Enter consultant name" />
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput style={[styles.input, styles.textArea]} value={consultationForm.notes} onChangeText={(t) => setConsultationForm({ ...consultationForm, notes: t })} placeholder="Reason for consultation..." multiline />
          </>
        );
        break;

      case 'note':
        title = 'Add Daily Note';
        onSave = handleSaveNote;
        content = (
          <>
            <Text style={styles.inputLabel}>Note Type</Text>
            <View style={styles.noteTypes}>
              {(['Nursing', 'Doctor Progress', 'Care Update'] as const).map((type) => (
                <TouchableOpacity key={type} style={[styles.noteTypeButton, noteForm.type === type && styles.noteTypeButtonActive]} onPress={() => setNoteForm({ ...noteForm, type })}>
                  <Text style={[styles.noteTypeButtonText, noteForm.type === type && styles.noteTypeButtonTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.inputLabel}>Content *</Text>
            <TextInput style={[styles.input, styles.textArea, { height: 120 }]} value={noteForm.content} onChangeText={(t) => setNoteForm({ ...noteForm, content: t })} placeholder="Enter note content..." multiline />
          </>
        );
        break;

      case 'report':
        title = 'Add Report';
        onSave = handleSaveReport;
        content = (
          <>
            <Text style={styles.inputLabel}>Report Type</Text>
            <View style={styles.noteTypes}>
              {['Lab', 'Imaging', 'Document'].map((type) => (
                <TouchableOpacity key={type} style={[styles.noteTypeButton, reportForm.type === type && styles.noteTypeButtonActive]} onPress={() => setReportForm({ ...reportForm, type })}>
                  <Text style={[styles.noteTypeButtonText, reportForm.type === type && styles.noteTypeButtonTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.inputLabel}>Report Name *</Text>
            <TextInput style={styles.input} value={reportForm.name} onChangeText={(t) => setReportForm({ ...reportForm, name: t })} placeholder="e.g., Complete Blood Count" />
          </>
        );
        break;
    }

    return (
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + SPACING.md }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.darkGray} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {content}
              <TouchableOpacity style={styles.primaryButton} onPress={onSave}>
                <Text style={styles.primaryButtonText}>Save</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header title={patient.name} showBack showNotification={false} showProfile={false} />
      <View style={[styles.statusBanner, { backgroundColor: `${getStatusColor(patient.status)}15` }]}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(patient.status) }]} />
        <Text style={[styles.statusBannerText, { color: getStatusColor(patient.status) }]}>{patient.status}</Text>
        <Text style={styles.bedText}>{patient.bedNumber}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabNav} contentContainerStyle={styles.tabNavContent}>
        {TABS.map((tab) => (
          <TouchableOpacity key={tab.key} style={[styles.tab, activeTab === tab.key && styles.tabActive]} onPress={() => setActiveTab(tab.key)}>
            <Ionicons name={tab.icon} size={20} color={activeTab === tab.key ? COLORS.primary : COLORS.gray} />
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView style={styles.contentScroll} contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + SPACING.xl }]} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>
      {renderModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  errorText: { fontSize: FONT_SIZE.lg, color: COLORS.gray, marginBottom: SPACING.md },
  backButton: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md },
  backButtonText: { color: COLORS.white, fontWeight: '600' },
  statusBanner: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, marginHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: SPACING.sm },
  statusBannerText: { fontSize: FONT_SIZE.md, fontWeight: '600', flex: 1 },
  bedText: { fontSize: FONT_SIZE.sm, color: COLORS.gray, fontWeight: '500' },
  tabNav: { maxHeight: 70, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  tabNavContent: { paddingHorizontal: SPACING.sm },
  tab: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, alignItems: 'center', marginHorizontal: SPACING.xs },
  tabActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
  tabLabel: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  tabLabelActive: { color: COLORS.primary, fontWeight: '600' },
  contentScroll: { flex: 1 },
  contentContainer: { padding: SPACING.md },
  tabContent: { gap: SPACING.md },
  card: { backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  cardActions: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { marginLeft: SPACING.sm },
  cardTitle: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.darkGray, marginBottom: SPACING.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  infoLabel: { fontSize: FONT_SIZE.md, color: COLORS.gray },
  infoValue: { fontSize: FONT_SIZE.md, color: COLORS.darkGray, fontWeight: '500' },
  diagnosisText: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '500' },
  bedInfo: { alignItems: 'center', padding: SPACING.lg },
  bedIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md },
  bedNumber: { fontSize: FONT_SIZE.xxl, fontWeight: '700', color: COLORS.darkGray },
  wardName: { fontSize: FONT_SIZE.md, color: COLORS.gray, marginTop: SPACING.xs },
  inputLabel: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginBottom: SPACING.xs, marginTop: SPACING.sm },
  input: { backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.sm, padding: SPACING.md, fontSize: FONT_SIZE.md, color: COLORS.darkGray },
  textArea: { height: 80, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, alignItems: 'center', marginTop: SPACING.md },
  primaryButtonText: { color: COLORS.white, fontSize: FONT_SIZE.md, fontWeight: '600' },
  dangerButton: { backgroundColor: '#FFEBEE', borderRadius: BORDER_RADIUS.md, padding: SPACING.md, alignItems: 'center' },
  dangerButtonText: { color: COLORS.error, fontSize: FONT_SIZE.md, fontWeight: '600' },
  deviceConnected: { alignItems: 'center', padding: SPACING.lg },
  deviceTitle: { fontSize: FONT_SIZE.xl, fontWeight: '600', color: COLORS.success, marginTop: SPACING.md },
  deviceInfo: { fontSize: FONT_SIZE.md, color: COLORS.gray, marginTop: SPACING.xs },
  stepIndicator: { flexDirection: 'row', justifyContent: 'center', marginBottom: SPACING.lg },
  step: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center', marginHorizontal: SPACING.xs },
  stepActive: { backgroundColor: COLORS.primary },
  stepText: { fontSize: FONT_SIZE.sm, color: COLORS.gray, fontWeight: '600' },
  stepTextActive: { color: COLORS.white },
  stepContent: { alignItems: 'center', padding: SPACING.md },
  stepTitle: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.darkGray, marginTop: SPACING.md, marginBottom: SPACING.sm },
  stepDescription: { fontSize: FONT_SIZE.md, color: COLORS.gray, textAlign: 'center' },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  vitalItem: { width: '48%', backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.sm, padding: SPACING.md, marginBottom: SPACING.sm, alignItems: 'center' },
  vitalLabel: { fontSize: FONT_SIZE.xs, color: COLORS.gray },
  vitalValue: { fontSize: FONT_SIZE.xxl, fontWeight: '700', color: COLORS.darkGray, marginTop: SPACING.xs },
  vitalUnit: { fontSize: FONT_SIZE.xs, color: COLORS.gray },
  vitalTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray, textAlign: 'center', marginTop: SPACING.md },
  vitalLogItem: { paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  vitalLogTime: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginBottom: SPACING.xs },
  vitalLogData: { fontSize: FONT_SIZE.sm, color: COLORS.darkGray },
  sourceTag: { alignSelf: 'flex-start', backgroundColor: COLORS.lightGray, paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: BORDER_RADIUS.sm, marginTop: SPACING.xs },
  deviceTag: { backgroundColor: '#E8F5E9' },
  sourceText: { fontSize: FONT_SIZE.xs, color: COLORS.gray },
  deviceSourceText: { color: COLORS.success },
  emptyText: { fontSize: FONT_SIZE.md, color: COLORS.gray, textAlign: 'center', padding: SPACING.lg },
  symptomItem: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  symptomHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  symptomName: { fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.darkGray },
  symptomDetails: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.xs },
  severityBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: BORDER_RADIUS.sm, marginRight: SPACING.sm },
  severityText: { fontSize: FONT_SIZE.xs, fontWeight: '500' },
  symptomDuration: { fontSize: FONT_SIZE.sm, color: COLORS.gray },
  symptomNotes: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.xs, fontStyle: 'italic' },
  symptomTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  medicationItem: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  medicationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  medicationName: { fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.darkGray },
  statusBadge: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.sm },
  statusText: { fontSize: FONT_SIZE.xs, fontWeight: '500' },
  medicationDetails: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.xs },
  medicationDuration: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  procedureItem: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  procedureHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  procedureName: { fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.darkGray },
  procedureCategory: { fontSize: FONT_SIZE.sm, color: COLORS.primary, marginTop: SPACING.xs },
  procedureNotes: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.xs, fontStyle: 'italic' },
  procedureTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  ventItem: { paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  ventMode: { fontSize: FONT_SIZE.md, fontWeight: '600', color: '#7B1FA2' },
  ventParams: { flexDirection: 'row', flexWrap: 'wrap', marginTop: SPACING.xs },
  ventParam: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginRight: SPACING.md },
  ventTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  vapItem: { paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  vapTimestamp: { fontSize: FONT_SIZE.sm, fontWeight: '500', color: COLORS.darkGray, marginBottom: SPACING.xs },
  vapGrid: { flexDirection: 'column' },
  vapCheckItem: { flexDirection: 'row', alignItems: 'center', marginVertical: 2 },
  vapCheckLabel: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginLeft: SPACING.xs },
  vapCheckRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm },
  consultItem: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  consultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  consultSpecialty: { fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.darkGray },
  consultConsultant: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.xs },
  consultNotes: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.xs, fontStyle: 'italic' },
  consultTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray, marginTop: SPACING.xs },
  noteItem: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  noteTypeBadge: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.sm },
  noteTypeText: { fontSize: FONT_SIZE.xs, fontWeight: '500' },
  noteTimestamp: { fontSize: FONT_SIZE.xs, color: COLORS.gray },
  noteContent: { fontSize: FONT_SIZE.md, color: COLORS.darkGray, lineHeight: 22 },
  noteAuthor: { fontSize: FONT_SIZE.sm, color: COLORS.gray, marginTop: SPACING.sm, fontStyle: 'italic' },
  reportItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  reportContent: { flex: 1, marginLeft: SPACING.md },
  reportName: { fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.darkGray },
  reportType: { fontSize: FONT_SIZE.sm, color: COLORS.gray },
  reportDate: { fontSize: FONT_SIZE.xs, color: COLORS.gray },
  emptyReports: { alignItems: 'center', padding: SPACING.xl },
  uploadButton: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.primary, borderRadius: BORDER_RADIUS.md },
  uploadButtonText: { color: COLORS.primary, marginLeft: SPACING.sm, fontWeight: '500' },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm },
  historyText: { fontSize: FONT_SIZE.md, color: COLORS.darkGray, marginLeft: SPACING.sm },
  allergyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, backgroundColor: '#FFEBEE', paddingHorizontal: SPACING.sm, borderRadius: BORDER_RADIUS.sm, marginBottom: SPACING.xs },
  allergyText: { fontSize: FONT_SIZE.md, color: COLORS.error, marginLeft: SPACING.sm },
  riskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm },
  riskText: { fontSize: FONT_SIZE.md, color: COLORS.darkGray, marginLeft: SPACING.sm },
  currentStatus: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.md },
  statusIndicator: { width: 12, height: 12, borderRadius: 6, marginRight: SPACING.sm },
  currentStatusText: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.darkGray },
  statusLabel: { fontSize: FONT_SIZE.md, color: COLORS.gray, marginTop: SPACING.md, marginBottom: SPACING.sm },
  statusOptions: { gap: SPACING.sm },
  statusOption: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, borderWidth: 1, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.xs },
  statusOptionActive: { backgroundColor: '#E3F2FD' },
  statusOptionText: { fontSize: FONT_SIZE.md, color: COLORS.gray },
  actionButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  actionButtonText: { flex: 1, fontSize: FONT_SIZE.md, color: COLORS.darkGray, marginLeft: SPACING.md },
  dischargeButton: { borderBottomWidth: 0, marginTop: SPACING.sm },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: BORDER_RADIUS.xl, borderTopRightRadius: BORDER_RADIUS.xl, padding: SPACING.md, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md, paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  modalTitle: { fontSize: FONT_SIZE.xl, fontWeight: '600', color: COLORS.darkGray },
  vitalInputRow: { flexDirection: 'row', justifyContent: 'space-between' },
  vitalInputHalf: { width: '48%' },
  chipContainer: { marginBottom: SPACING.sm },
  chip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.full, backgroundColor: COLORS.background, marginRight: SPACING.sm },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: FONT_SIZE.sm, color: COLORS.gray },
  chipTextActive: { color: COLORS.white },
  severityRow: { flexDirection: 'row', justifyContent: 'space-between' },
  severityChip: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderRadius: BORDER_RADIUS.sm, marginHorizontal: SPACING.xs },
  severityChipText: { fontSize: FONT_SIZE.sm, fontWeight: '500' },
  categoryButton: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.background, marginBottom: SPACING.sm },
  categoryButtonActive: { backgroundColor: '#E3F2FD' },
  categoryButtonText: { fontSize: FONT_SIZE.md, color: COLORS.gray },
  categoryButtonTextActive: { color: COLORS.primary, fontWeight: '500' },
  procedureOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  procedureOptionActive: { backgroundColor: '#E3F2FD' },
  procedureOptionText: { fontSize: FONT_SIZE.md, color: COLORS.darkGray },
  procedureOptionTextActive: { color: COLORS.primary, fontWeight: '500' },
  noteTypes: { flexDirection: 'row', marginBottom: SPACING.md },
  noteTypeButton: { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', backgroundColor: COLORS.background, marginHorizontal: SPACING.xs, borderRadius: BORDER_RADIUS.sm },
  noteTypeButtonActive: { backgroundColor: '#E3F2FD' },
  noteTypeButtonText: { fontSize: FONT_SIZE.sm, color: COLORS.gray },
  noteTypeButtonTextActive: { color: COLORS.primary, fontWeight: '500' },
});
