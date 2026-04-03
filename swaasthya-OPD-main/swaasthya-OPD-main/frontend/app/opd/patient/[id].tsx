import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../../src/constants/theme';
import { useStore } from '../../../src/store/useStore';
import {
  COMMON_SYMPTOMS,
  SEVERITY_OPTIONS,
  COMMON_MEDICATIONS,
  ROUTES,
  FREQUENCIES,
  DURATIONS,
  PROCEDURE_CATEGORIES,
  GENERAL_PROCEDURES,
  RESPIRATORY_PROCEDURES,
  MINOR_SURGICAL_PROCEDURES,
  DOCTORS,
  WARDS,
  BEDS_BY_WARD,
  DEVICE_HUBS,
  DEVICE_TYPES,
} from '../../../src/constants/data';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TABS = [
  { id: 'profile', label: 'Profile', icon: 'person-outline' },
  { id: 'symptoms', label: 'Symptoms', icon: 'thermometer-outline' },
  { id: 'vitals', label: 'Vitals', icon: 'heart-outline' },
  { id: 'trends', label: 'Trends', icon: 'trending-up-outline' },
  { id: 'medications', label: 'Medications', icon: 'medical-outline' },
  { id: 'procedures', label: 'Procedures', icon: 'bandage-outline' },
  { id: 'consultation', label: 'Consultation', icon: 'clipboard-outline' },
  { id: 'reports', label: 'Reports', icon: 'document-outline' },
  { id: 'history', label: 'History', icon: 'time-outline' },
  { id: 'disposition', label: 'Disposition', icon: 'exit-outline' },
];

export default function PatientRecordScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    currentPatient,
    fetchPatient,
    symptoms,
    fetchSymptoms,
    createSymptom,
    updateSymptom,
    deleteSymptom,
    vitals,
    latestVitals,
    fetchVitals,
    fetchLatestVitals,
    createVitals,
    medications,
    fetchMedications,
    createMedication,
    deleteMedication,
    procedures,
    fetchProcedures,
    createProcedure,
    updateProcedure,
    consultation,
    fetchConsultation,
    createConsultation,
    updateConsultation,
    reports,
    fetchReports,
    createReport,
    deleteReport,
    medicalHistory,
    fetchMedicalHistory,
    saveMedicalHistory,
    followUps,
    fetchFollowUps,
    createFollowUp,
    createAdmission,
    devicePairings,
    fetchDevicePairings,
    pairDevice,
    unpairDevice,
    dischargePatient,
    sendToEmergency,
  } = useStore();

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');

  useEffect(() => {
    loadPatientData();
  }, [id]);

  const loadPatientData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchPatient(id as string),
        fetchSymptoms(id as string),
        fetchVitals(id as string),
        fetchLatestVitals(id as string),
        fetchMedications(id as string),
        fetchProcedures(id as string),
        fetchConsultation(id as string),
        fetchReports(id as string),
        fetchMedicalHistory(id as string),
        fetchFollowUps(id as string),
        fetchDevicePairings(id as string),
      ]);
    } catch (error) {
      console.error('Error loading patient data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (type: string) => {
    setModalType(type);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setModalType('');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primaryBlue} />
          <Text style={styles.loadingText}>Loading patient data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentPatient) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.error} />
          <Text style={styles.errorText}>Patient not found</Text>
          <TouchableOpacity style={styles.backButtonLarge} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Waiting':
        return { bg: COLORS.badgeWaiting, text: COLORS.badgeWaitingText };
      case 'In Consultation':
        return { bg: COLORS.badgeInConsultation, text: COLORS.badgeInConsultationText };
      case 'Completed':
        return { bg: COLORS.badgeCompleted, text: COLORS.badgeCompletedText };
      case 'Follow-up':
        return { bg: COLORS.badgeFollowUp, text: COLORS.badgeFollowUpText };
      default:
        return { bg: COLORS.gray200, text: COLORS.gray600 };
    }
  };

  const badgeStyle = getStatusBadgeStyle(currentPatient.status);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <View style={styles.patientHeader}>
          <Text style={styles.patientName} numberOfLines={1}>{currentPatient.name}</Text>
          <Text style={styles.patientId}>{currentPatient.patient_id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: badgeStyle.bg }]}>
          <Text style={[styles.statusText, { color: badgeStyle.text }]}>{currentPatient.status}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContent}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Ionicons
                name={tab.icon as any}
                size={18}
                color={activeTab === tab.id ? COLORS.primaryBlue : COLORS.gray500}
              />
              <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'profile' && <ProfileTab patient={currentPatient} />}
        {activeTab === 'symptoms' && (
          <SymptomsTab
            symptoms={symptoms}
            patientId={id as string}
            onAdd={() => openModal('symptom')}
            onUpdate={updateSymptom}
            onDelete={deleteSymptom}
          />
        )}
        {activeTab === 'vitals' && (
          <VitalsTab
            vitals={vitals}
            latestVitals={latestVitals}
            patientId={id as string}
            onAdd={() => openModal('vitals')}
            onPairDevice={() => openModal('device')}
          />
        )}
        {activeTab === 'trends' && <TrendsTab vitals={vitals} />}
        {activeTab === 'medications' && (
          <MedicationsTab
            medications={medications}
            patientId={id as string}
            onAdd={() => openModal('medication')}
            onDelete={deleteMedication}
          />
        )}
        {activeTab === 'procedures' && (
          <ProceduresTab
            procedures={procedures}
            patientId={id as string}
            onAdd={() => openModal('procedure')}
            onUpdate={updateProcedure}
          />
        )}
        {activeTab === 'consultation' && (
          <ConsultationTab
            consultation={consultation}
            patientId={id as string}
            onSave={(data) => consultation ? updateConsultation(consultation.id, data) : createConsultation({ patient_id: id as string, ...data })}
          />
        )}
        {activeTab === 'reports' && (
          <ReportsTab
            reports={reports}
            patientId={id as string}
            onUpload={() => openModal('report')}
            onDelete={deleteReport}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab
            medicalHistory={medicalHistory}
            patientId={id as string}
            onSave={saveMedicalHistory}
          />
        )}
        {activeTab === 'disposition' && (
          <DispositionTab
            patientId={id as string}
            onDischarge={async () => {
              Alert.alert('Confirm Discharge', 'Are you sure you want to discharge this patient?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Discharge',
                  onPress: async () => {
                    await dischargePatient(id as string);
                    Alert.alert('Success', 'Patient discharged successfully');
                    router.back();
                  },
                },
              ]);
            }}
            onFollowUp={() => openModal('followup')}
            onAdmit={() => openModal('admission')}
            onEmergency={async () => {
              Alert.alert('Confirm', 'Send patient to Emergency?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Confirm',
                  onPress: async () => {
                    await sendToEmergency(id as string);
                    Alert.alert('Success', 'Patient sent to Emergency');
                    router.back();
                  },
                },
              ]);
            }}
          />
        )}
      </ScrollView>

      {/* Modals */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            {modalType === 'symptom' && (
              <SymptomModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={createSymptom}
              />
            )}
            {modalType === 'vitals' && (
              <VitalsModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={createVitals}
              />
            )}
            {modalType === 'medication' && (
              <MedicationModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={createMedication}
              />
            )}
            {modalType === 'procedure' && (
              <ProcedureModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={createProcedure}
              />
            )}
            {modalType === 'report' && (
              <ReportModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={createReport}
              />
            )}
            {modalType === 'followup' && (
              <FollowUpModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={async (data) => {
                  await createFollowUp(data);
                  Alert.alert('Success', 'Follow-up scheduled');
                  closeModal();
                }}
              />
            )}
            {modalType === 'admission' && (
              <AdmissionModal
                patientId={id as string}
                onClose={closeModal}
                onCreate={async (data) => {
                  await createAdmission(data);
                  Alert.alert('Success', 'Patient admitted to IPD');
                  closeModal();
                  router.back();
                }}
              />
            )}
            {modalType === 'device' && (
              <DevicePairingModal
                patientId={id as string}
                onClose={closeModal}
                onPair={async (data) => {
                  await pairDevice(data);
                  Alert.alert('Success', 'Device paired successfully');
                  closeModal();
                }}
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Profile Tab Component
const ProfileTab = ({ patient }: { patient: any }) => (
  <View style={styles.tabContent}>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Demographics</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Name</Text>
        <Text style={styles.infoValue}>{patient.name}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Age</Text>
        <Text style={styles.infoValue}>{patient.age} years</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Gender</Text>
        <Text style={styles.infoValue}>{patient.gender}</Text>
      </View>
    </View>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Contact Information</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Phone</Text>
        <Text style={styles.infoValue}>{patient.phone}</Text>
      </View>
    </View>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Visit Details</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Chief Complaint</Text>
        <Text style={styles.infoValue}>{patient.chief_complaint}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Department</Text>
        <Text style={styles.infoValue}>{patient.department}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Visit Type</Text>
        <Text style={styles.infoValue}>{patient.visit_type}</Text>
      </View>
    </View>
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Assigned Doctor</Text>
      <View style={styles.doctorInfo}>
        <View style={styles.doctorAvatar}>
          <Ionicons name="person" size={24} color={COLORS.white} />
        </View>
        <Text style={styles.doctorName}>{patient.doctor}</Text>
      </View>
    </View>
  </View>
);

// Symptoms Tab Component
const SymptomsTab = ({ symptoms, patientId, onAdd, onUpdate, onDelete }: any) => (
  <View style={styles.tabContent}>
    <View style={styles.tabHeader}>
      <Text style={styles.tabTitle}>Symptoms</Text>
      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Ionicons name="add" size={20} color={COLORS.white} />
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>
    </View>
    {symptoms.length === 0 ? (
      <View style={styles.emptyState}>
        <Ionicons name="thermometer-outline" size={48} color={COLORS.gray300} />
        <Text style={styles.emptyText}>No symptoms recorded</Text>
      </View>
    ) : (
      symptoms.map((symptom: any) => (
        <View key={symptom.id} style={styles.card}>
          <View style={styles.symptomHeader}>
            <Text style={styles.symptomName}>{symptom.name}</Text>
            <View style={[
              styles.severityBadge,
              {
                backgroundColor:
                  symptom.severity === 'Severe' ? COLORS.emergencyRed :
                  symptom.severity === 'Moderate' ? COLORS.triageYellow :
                  COLORS.ipdGreen
              }
            ]}>
              <Text style={[
                styles.severityText,
                {
                  color:
                    symptom.severity === 'Severe' ? COLORS.error :
                    symptom.severity === 'Moderate' ? COLORS.warning :
                    COLORS.success
                }
              ]}>{symptom.severity}</Text>
            </View>
          </View>
          <Text style={styles.symptomDuration}>Duration: {symptom.duration}</Text>
          {symptom.notes && <Text style={styles.symptomNotes}>{symptom.notes}</Text>}
          <View style={styles.symptomActions}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                symptom.status === 'Resolved' && styles.statusButtonActive
              ]}
              onPress={() => onUpdate(symptom.id, { status: symptom.status === 'Active' ? 'Resolved' : 'Active' })}
            >
              <Text style={[
                styles.statusButtonText,
                symptom.status === 'Resolved' && styles.statusButtonTextActive
              ]}>
                {symptom.status === 'Active' ? 'Mark Resolved' : 'Resolved'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete(symptom.id)}>
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        </View>
      ))
    )}
  </View>
);

// Vitals Tab Component
const VitalsTab = ({ vitals, latestVitals, patientId, onAdd, onPairDevice }: any) => (
  <View style={styles.tabContent}>
    <View style={styles.tabHeader}>
      <Text style={styles.tabTitle}>Vitals</Text>
      <View style={styles.headerButtons}>
        <TouchableOpacity style={styles.deviceButton} onPress={onPairDevice}>
          <Ionicons name="bluetooth" size={18} color={COLORS.primaryBlue} />
          <Text style={styles.deviceButtonText}>Pair Device</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addButton} onPress={onAdd}>
          <Ionicons name="add" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
    
    {latestVitals && (
      <View style={styles.vitalsGrid}>
        <VitalCard
          label="Blood Pressure"
          value={latestVitals.blood_pressure_systolic && latestVitals.blood_pressure_diastolic
            ? `${latestVitals.blood_pressure_systolic}/${latestVitals.blood_pressure_diastolic}`
            : '--'}
          unit="mmHg"
          icon="heart"
          color={COLORS.error}
        />
        <VitalCard
          label="Pulse"
          value={latestVitals.pulse || '--'}
          unit="bpm"
          icon="pulse"
          color={COLORS.primaryBlue}
        />
        <VitalCard
          label="Resp. Rate"
          value={latestVitals.respiratory_rate || '--'}
          unit="/min"
          icon="fitness"
          color={COLORS.success}
        />
        <VitalCard
          label="Temperature"
          value={latestVitals.temperature || '--'}
          unit="°F"
          icon="thermometer"
          color={COLORS.warning}
        />
        <VitalCard
          label="SpO₂"
          value={latestVitals.spo2 || '--'}
          unit="%"
          icon="water"
          color="#8B5CF6"
        />
        <View style={styles.vitalCardPlaceholder} />
      </View>
    )}
    
    {!latestVitals && (
      <View style={styles.emptyState}>
        <Ionicons name="heart-outline" size={48} color={COLORS.gray300} />
        <Text style={styles.emptyText}>No vitals recorded</Text>
      </View>
    )}
  </View>
);

const VitalCard = ({ label, value, unit, icon, color }: any) => (
  <View style={styles.vitalCard}>
    <View style={[styles.vitalIcon, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.vitalLabel}>{label}</Text>
    <Text style={styles.vitalValue}>{value}</Text>
    <Text style={styles.vitalUnit}>{unit}</Text>
  </View>
);

// Trends Tab Component
const TrendsTab = ({ vitals }: any) => {
  if (vitals.length < 2) {
    return (
      <View style={styles.tabContent}>
        <View style={styles.emptyState}>
          <Ionicons name="trending-up-outline" size={48} color={COLORS.gray300} />
          <Text style={styles.emptyText}>Need at least 2 readings for trends</Text>
        </View>
      </View>
    );
  }

  // Simple text-based trends display
  const lastFiveVitals = vitals.slice(0, 5).reverse();

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vital Signs Trends</Text>
        <Text style={styles.trendNote}>Last {lastFiveVitals.length} readings</Text>
        
        <View style={styles.trendSection}>
          <Text style={styles.trendLabel}>Blood Pressure (Systolic)</Text>
          <View style={styles.trendValues}>
            {lastFiveVitals.map((v: any, i: number) => (
              <View key={i} style={styles.trendValue}>
                <Text style={styles.trendNumber}>{v.blood_pressure_systolic || '-'}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.trendSection}>
          <Text style={styles.trendLabel}>Pulse (bpm)</Text>
          <View style={styles.trendValues}>
            {lastFiveVitals.map((v: any, i: number) => (
              <View key={i} style={styles.trendValue}>
                <Text style={styles.trendNumber}>{v.pulse || '-'}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.trendSection}>
          <Text style={styles.trendLabel}>SpO₂ (%)</Text>
          <View style={styles.trendValues}>
            {lastFiveVitals.map((v: any, i: number) => (
              <View key={i} style={styles.trendValue}>
                <Text style={styles.trendNumber}>{v.spo2 || '-'}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.trendSection}>
          <Text style={styles.trendLabel}>Temperature (°F)</Text>
          <View style={styles.trendValues}>
            {lastFiveVitals.map((v: any, i: number) => (
              <View key={i} style={styles.trendValue}>
                <Text style={styles.trendNumber}>{v.temperature || '-'}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

// Medications Tab Component
const MedicationsTab = ({ medications, patientId, onAdd, onDelete }: any) => (
  <View style={styles.tabContent}>
    <View style={styles.tabHeader}>
      <Text style={styles.tabTitle}>Medications</Text>
      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Ionicons name="add" size={20} color={COLORS.white} />
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>
    </View>
    {medications.length === 0 ? (
      <View style={styles.emptyState}>
        <Ionicons name="medical-outline" size={48} color={COLORS.gray300} />
        <Text style={styles.emptyText}>No medications prescribed</Text>
      </View>
    ) : (
      medications.map((med: any) => (
        <View key={med.id} style={styles.card}>
          <View style={styles.medHeader}>
            <Text style={styles.medName}>{med.drug_name}</Text>
            <TouchableOpacity onPress={() => onDelete(med.id)}>
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>
          <View style={styles.medDetails}>
            <View style={styles.medDetail}>
              <Text style={styles.medDetailLabel}>Dose</Text>
              <Text style={styles.medDetailValue}>{med.dose}</Text>
            </View>
            <View style={styles.medDetail}>
              <Text style={styles.medDetailLabel}>Route</Text>
              <Text style={styles.medDetailValue}>{med.route}</Text>
            </View>
            <View style={styles.medDetail}>
              <Text style={styles.medDetailLabel}>Frequency</Text>
              <Text style={styles.medDetailValue}>{med.frequency}</Text>
            </View>
            <View style={styles.medDetail}>
              <Text style={styles.medDetailLabel}>Duration</Text>
              <Text style={styles.medDetailValue}>{med.duration}</Text>
            </View>
          </View>
          {med.instructions && (
            <Text style={styles.medInstructions}>{med.instructions}</Text>
          )}
        </View>
      ))
    )}
  </View>
);

// Procedures Tab Component
const ProceduresTab = ({ procedures, patientId, onAdd, onUpdate }: any) => (
  <View style={styles.tabContent}>
    <View style={styles.tabHeader}>
      <Text style={styles.tabTitle}>Procedures</Text>
      <TouchableOpacity style={styles.addButton} onPress={onAdd}>
        <Ionicons name="add" size={20} color={COLORS.white} />
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>
    </View>
    {procedures.length === 0 ? (
      <View style={styles.emptyState}>
        <Ionicons name="bandage-outline" size={48} color={COLORS.gray300} />
        <Text style={styles.emptyText}>No procedures documented</Text>
      </View>
    ) : (
      procedures.map((proc: any) => (
        <View key={proc.id} style={styles.card}>
          <View style={styles.procHeader}>
            <Text style={styles.procName}>{proc.name}</Text>
            <View style={[
              styles.procStatusBadge,
              { backgroundColor: proc.status === 'Completed' ? COLORS.ipdGreen : COLORS.triageYellow }
            ]}>
              <Text style={[
                styles.procStatusText,
                { color: proc.status === 'Completed' ? COLORS.success : COLORS.warning }
              ]}>{proc.status}</Text>
            </View>
          </View>
          <Text style={styles.procCategory}>{proc.category}</Text>
          {proc.notes && <Text style={styles.procNotes}>{proc.notes}</Text>}
          {proc.status === 'Pending' && (
            <TouchableOpacity
              style={styles.completeButton}
              onPress={() => onUpdate(proc.id, { status: 'Completed' })}
            >
              <Ionicons name="checkmark" size={18} color={COLORS.white} />
              <Text style={styles.completeButtonText}>Mark Complete</Text>
            </TouchableOpacity>
          )}
        </View>
      ))
    )}
  </View>
);

// Consultation Tab Component
const ConsultationTab = ({ consultation, patientId, onSave }: any) => {
  const [findings, setFindings] = useState(consultation?.examination_findings || '');
  const [diagnosis, setDiagnosis] = useState(consultation?.diagnosis || '');
  const [plan, setPlan] = useState(consultation?.treatment_plan || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        examination_findings: findings,
        diagnosis,
        treatment_plan: plan,
      });
      Alert.alert('Success', 'Consultation saved');
    } catch (error) {
      Alert.alert('Error', 'Failed to save consultation');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Examination Findings</Text>
        <TextInput
          style={styles.consultInput}
          placeholder="Enter examination findings..."
          placeholderTextColor={COLORS.gray400}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={findings}
          onChangeText={setFindings}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Diagnosis</Text>
        <TextInput
          style={styles.consultInput}
          placeholder="Enter diagnosis..."
          placeholderTextColor={COLORS.gray400}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          value={diagnosis}
          onChangeText={setDiagnosis}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Treatment Plan</Text>
        <TextInput
          style={styles.consultInput}
          placeholder="Enter treatment plan..."
          placeholderTextColor={COLORS.gray400}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={plan}
          onChangeText={setPlan}
        />
      </View>
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Consultation'}</Text>
      </TouchableOpacity>
    </View>
  );
};

// Reports Tab Component
const ReportsTab = ({ reports, patientId, onUpload, onDelete }: any) => (
  <View style={styles.tabContent}>
    <View style={styles.tabHeader}>
      <Text style={styles.tabTitle}>Reports</Text>
      <TouchableOpacity style={styles.addButton} onPress={onUpload}>
        <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
        <Text style={styles.addButtonText}>Upload</Text>
      </TouchableOpacity>
    </View>
    {reports.length === 0 ? (
      <View style={styles.emptyState}>
        <Ionicons name="document-outline" size={48} color={COLORS.gray300} />
        <Text style={styles.emptyText}>No reports uploaded</Text>
      </View>
    ) : (
      reports.map((report: any) => (
        <View key={report.id} style={styles.card}>
          <View style={styles.reportHeader}>
            <View style={styles.reportIcon}>
              <Ionicons name="document" size={24} color={COLORS.primaryBlue} />
            </View>
            <View style={styles.reportInfo}>
              <Text style={styles.reportTitle}>{report.title}</Text>
              <Text style={styles.reportDate}>
                {new Date(report.uploaded_at).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity onPress={() => onDelete(report.id)}>
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>
          {report.notes && <Text style={styles.reportNotes}>{report.notes}</Text>}
        </View>
      ))
    )}
  </View>
);

// History Tab Component
const HistoryTab = ({ medicalHistory, patientId, onSave }: any) => {
  const [illnesses, setIllnesses] = useState(medicalHistory?.past_illnesses?.join(', ') || '');
  const [allergies, setAllergies] = useState(medicalHistory?.allergies?.join(', ') || '');
  const [chronic, setChronic] = useState(medicalHistory?.chronic_conditions?.join(', ') || '');
  const [surgical, setSurgical] = useState(medicalHistory?.surgical_history?.join(', ') || '');
  const [family, setFamily] = useState(medicalHistory?.family_history || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        patient_id: patientId,
        past_illnesses: illnesses.split(',').map((s: string) => s.trim()).filter(Boolean),
        allergies: allergies.split(',').map((s: string) => s.trim()).filter(Boolean),
        chronic_conditions: chronic.split(',').map((s: string) => s.trim()).filter(Boolean),
        surgical_history: surgical.split(',').map((s: string) => s.trim()).filter(Boolean),
        family_history: family,
      });
      Alert.alert('Success', 'Medical history saved');
    } catch (error) {
      Alert.alert('Error', 'Failed to save medical history');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Past Illnesses</Text>
        <TextInput
          style={styles.historyInput}
          placeholder="Comma separated (e.g., Typhoid, Malaria)"
          placeholderTextColor={COLORS.gray400}
          value={illnesses}
          onChangeText={setIllnesses}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Allergies</Text>
        <TextInput
          style={styles.historyInput}
          placeholder="Comma separated (e.g., Penicillin, Dust)"
          placeholderTextColor={COLORS.gray400}
          value={allergies}
          onChangeText={setAllergies}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Chronic Conditions</Text>
        <TextInput
          style={styles.historyInput}
          placeholder="Comma separated (e.g., Diabetes, Hypertension)"
          placeholderTextColor={COLORS.gray400}
          value={chronic}
          onChangeText={setChronic}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Surgical History</Text>
        <TextInput
          style={styles.historyInput}
          placeholder="Comma separated (e.g., Appendectomy 2020)"
          placeholderTextColor={COLORS.gray400}
          value={surgical}
          onChangeText={setSurgical}
        />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Family History</Text>
        <TextInput
          style={styles.consultInput}
          placeholder="Enter family medical history..."
          placeholderTextColor={COLORS.gray400}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          value={family}
          onChangeText={setFamily}
        />
      </View>
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save History'}</Text>
      </TouchableOpacity>
    </View>
  );
};

// Disposition Tab Component
const DispositionTab = ({ patientId, onDischarge, onFollowUp, onAdmit, onEmergency }: any) => (
  <View style={styles.tabContent}>
    <Text style={styles.dispositionTitle}>Patient Outcome</Text>
    <Text style={styles.dispositionSubtitle}>Select the appropriate disposition for this patient</Text>
    
    <TouchableOpacity style={styles.dispositionOption} onPress={onDischarge}>
      <View style={[styles.dispositionIcon, { backgroundColor: COLORS.ipdGreen }]}>
        <Ionicons name="checkmark-circle" size={28} color={COLORS.success} />
      </View>
      <View style={styles.dispositionInfo}>
        <Text style={styles.dispositionOptionTitle}>Discharge Patient</Text>
        <Text style={styles.dispositionOptionDesc}>Complete consultation and discharge</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={COLORS.gray400} />
    </TouchableOpacity>

    <TouchableOpacity style={styles.dispositionOption} onPress={onFollowUp}>
      <View style={[styles.dispositionIcon, { backgroundColor: COLORS.opdBlue }]}>
        <Ionicons name="calendar" size={28} color={COLORS.primaryBlue} />
      </View>
      <View style={styles.dispositionInfo}>
        <Text style={styles.dispositionOptionTitle}>Schedule Follow-up</Text>
        <Text style={styles.dispositionOptionDesc}>Book a follow-up appointment</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={COLORS.gray400} />
    </TouchableOpacity>

    <TouchableOpacity style={styles.dispositionOption} onPress={onAdmit}>
      <View style={[styles.dispositionIcon, { backgroundColor: COLORS.triageYellow }]}>
        <Ionicons name="bed" size={28} color={COLORS.warning} />
      </View>
      <View style={styles.dispositionInfo}>
        <Text style={styles.dispositionOptionTitle}>Admit to IPD</Text>
        <Text style={styles.dispositionOptionDesc}>Admit patient for inpatient care</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={COLORS.gray400} />
    </TouchableOpacity>

    <TouchableOpacity style={styles.dispositionOption} onPress={onEmergency}>
      <View style={[styles.dispositionIcon, { backgroundColor: COLORS.emergencyRed }]}>
        <Ionicons name="alert-circle" size={28} color={COLORS.error} />
      </View>
      <View style={styles.dispositionInfo}>
        <Text style={styles.dispositionOptionTitle}>Send to Emergency</Text>
        <Text style={styles.dispositionOptionDesc}>Transfer to emergency department</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={COLORS.gray400} />
    </TouchableOpacity>
  </View>
);

// Modal Components - will continue in next file
const SymptomModal = ({ patientId, onClose, onCreate }: any) => {
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState('Mild');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  const filteredSymptoms = COMMON_SYMPTOMS.filter(s => 
    s.toLowerCase().includes(name.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Symptom name is required');
      return;
    }
    if (!duration.trim()) {
      Alert.alert('Error', 'Duration is required');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        name: name.trim(),
        severity,
        duration: duration.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add symptom');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Add Symptom</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Symptom Name *</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="Type or select symptom"
            placeholderTextColor={COLORS.gray400}
            value={name}
            onChangeText={(text) => {
              setName(text);
              setShowSuggestions(text.length > 0);
            }}
            onFocus={() => setShowSuggestions(name.length > 0)}
          />
          {showSuggestions && filteredSymptoms.length > 0 && (
            <View style={styles.suggestions}>
              {filteredSymptoms.slice(0, 5).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={styles.suggestionItem}
                  onPress={() => {
                    setName(s);
                    setShowSuggestions(false);
                  }}
                >
                  <Text style={styles.suggestionText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Severity *</Text>
          <View style={styles.severityOptions}>
            {SEVERITY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.severityOption,
                  severity === opt && styles.severityOptionActive,
                ]}
                onPress={() => setSeverity(opt)}
              >
                <Text style={[
                  styles.severityOptionText,
                  severity === opt && styles.severityOptionTextActive,
                ]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Duration *</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="e.g., 3 days, 1 week"
            placeholderTextColor={COLORS.gray400}
            value={duration}
            onChangeText={setDuration}
          />
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Notes</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            placeholder="Additional notes"
            placeholderTextColor={COLORS.gray400}
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Adding...' : 'Add Symptom'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const VitalsModal = ({ patientId, onClose, onCreate }: any) => {
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [respRate, setRespRate] = useState('');
  const [temp, setTemp] = useState('');
  const [spo2, setSpo2] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        blood_pressure_systolic: systolic ? parseInt(systolic) : null,
        blood_pressure_diastolic: diastolic ? parseInt(diastolic) : null,
        pulse: pulse ? parseInt(pulse) : null,
        respiratory_rate: respRate ? parseInt(respRate) : null,
        temperature: temp ? parseFloat(temp) : null,
        spo2: spo2 ? parseInt(spo2) : null,
        source: 'Manual',
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save vitals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Record Vitals</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalRow}>
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>BP Systolic</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="120"
              placeholderTextColor={COLORS.gray400}
              keyboardType="numeric"
              value={systolic}
              onChangeText={setSystolic}
            />
          </View>
          <View style={{ width: SPACING.md }} />
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>BP Diastolic</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="80"
              placeholderTextColor={COLORS.gray400}
              keyboardType="numeric"
              value={diastolic}
              onChangeText={setDiastolic}
            />
          </View>
        </View>
        <View style={styles.modalRow}>
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>Pulse (bpm)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="72"
              placeholderTextColor={COLORS.gray400}
              keyboardType="numeric"
              value={pulse}
              onChangeText={setPulse}
            />
          </View>
          <View style={{ width: SPACING.md }} />
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>Resp Rate (/min)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="16"
              placeholderTextColor={COLORS.gray400}
              keyboardType="numeric"
              value={respRate}
              onChangeText={setRespRate}
            />
          </View>
        </View>
        <View style={styles.modalRow}>
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>Temperature (°F)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="98.6"
              placeholderTextColor={COLORS.gray400}
              keyboardType="decimal-pad"
              value={temp}
              onChangeText={setTemp}
            />
          </View>
          <View style={{ width: SPACING.md }} />
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>SpO₂ (%)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="98"
              placeholderTextColor={COLORS.gray400}
              keyboardType="numeric"
              value={spo2}
              onChangeText={setSpo2}
            />
          </View>
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Saving...' : 'Save Vitals'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const MedicationModal = ({ patientId, onClose, onCreate }: any) => {
  const [drug, setDrug] = useState('');
  const [dose, setDose] = useState('');
  const [route, setRoute] = useState('Oral');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');
  const [showDrugSuggestions, setShowDrugSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  const filteredDrugs = COMMON_MEDICATIONS.filter(d =>
    d.toLowerCase().includes(drug.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!drug.trim() || !dose.trim() || !frequency || !duration) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        drug_name: drug.trim(),
        dose: dose.trim(),
        route,
        frequency,
        duration,
        instructions: instructions.trim(),
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add medication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Add Medication</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Drug Name *</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="Type or select drug"
            placeholderTextColor={COLORS.gray400}
            value={drug}
            onChangeText={(text) => {
              setDrug(text);
              setShowDrugSuggestions(text.length > 0);
            }}
          />
          {showDrugSuggestions && filteredDrugs.length > 0 && (
            <View style={styles.suggestions}>
              {filteredDrugs.slice(0, 5).map((d) => (
                <TouchableOpacity
                  key={d}
                  style={styles.suggestionItem}
                  onPress={() => {
                    setDrug(d);
                    setShowDrugSuggestions(false);
                  }}
                >
                  <Text style={styles.suggestionText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={styles.modalRow}>
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>Dose *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g., 500mg"
              placeholderTextColor={COLORS.gray400}
              value={dose}
              onChangeText={setDose}
            />
          </View>
          <View style={{ width: SPACING.md }} />
          <View style={[styles.modalField, { flex: 1 }]}>
            <Text style={styles.modalLabel}>Route</Text>
            <View style={styles.smallSelect}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {ROUTES.slice(0, 4).map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[
                      styles.smallOption,
                      route === r && styles.smallOptionActive,
                    ]}
                    onPress={() => setRoute(r)}
                  >
                    <Text style={[
                      styles.smallOptionText,
                      route === r && styles.smallOptionTextActive,
                    ]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Frequency *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {FREQUENCIES.slice(0, 6).map((f) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.chipOption,
                  frequency === f && styles.chipOptionActive,
                ]}
                onPress={() => setFrequency(f)}
              >
                <Text style={[
                  styles.chipOptionText,
                  frequency === f && styles.chipOptionTextActive,
                ]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Duration *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.chipOption,
                  duration === d && styles.chipOptionActive,
                ]}
                onPress={() => setDuration(d)}
              >
                <Text style={[
                  styles.chipOptionText,
                  duration === d && styles.chipOptionTextActive,
                ]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Instructions</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="e.g., Take with food"
            placeholderTextColor={COLORS.gray400}
            value={instructions}
            onChangeText={setInstructions}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Adding...' : 'Add Medication'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const ProcedureModal = ({ patientId, onClose, onCreate }: any) => {
  const [category, setCategory] = useState('General Procedures');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const getProcedures = () => {
    switch (category) {
      case 'General Procedures':
        return GENERAL_PROCEDURES;
      case 'Respiratory Procedures':
        return RESPIRATORY_PROCEDURES;
      case 'Minor Surgical Procedures':
        return MINOR_SURGICAL_PROCEDURES;
      default:
        return [];
    }
  };

  const handleSubmit = async () => {
    if (!name) {
      Alert.alert('Error', 'Please select a procedure');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        name,
        category,
        notes: notes.trim(),
        status: 'Pending',
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add procedure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Add Procedure</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Category</Text>
          {PROCEDURE_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryOption,
                category === cat.name && styles.categoryOptionActive,
              ]}
              onPress={() => {
                setCategory(cat.name);
                setName('');
              }}
            >
              <Text style={[
                styles.categoryOptionText,
                category === cat.name && styles.categoryOptionTextActive,
              ]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Procedure *</Text>
          {getProcedures().map((proc) => (
            <TouchableOpacity
              key={proc}
              style={[
                styles.procedureOption,
                name === proc && styles.procedureOptionActive,
              ]}
              onPress={() => setName(proc)}
            >
              <Ionicons
                name={name === proc ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={name === proc ? COLORS.primaryBlue : COLORS.gray400}
              />
              <Text style={[
                styles.procedureOptionText,
                name === proc && styles.procedureOptionTextActive,
              ]}>{proc}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Notes</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            placeholder="Additional notes"
            placeholderTextColor={COLORS.gray400}
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Adding...' : 'Add Procedure'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const ReportModal = ({ patientId, onClose, onCreate }: any) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [imageData, setImageData] = useState('');
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageData(result.assets[0].base64);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera permissions');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageData(result.assets[0].base64);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Report title is required');
      return;
    }
    if (!imageData) {
      Alert.alert('Error', 'Please select or capture an image');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        title: title.trim(),
        file_type: 'image',
        file_data: imageData,
        notes: notes.trim(),
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to upload report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Upload Report</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Report Title *</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="e.g., Blood Test Report"
            placeholderTextColor={COLORS.gray400}
            value={title}
            onChangeText={setTitle}
          />
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Upload Image *</Text>
          <View style={styles.uploadButtons}>
            <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
              <Ionicons name="camera" size={24} color={COLORS.primaryBlue} />
              <Text style={styles.uploadButtonText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
              <Ionicons name="images" size={24} color={COLORS.primaryBlue} />
              <Text style={styles.uploadButtonText}>Gallery</Text>
            </TouchableOpacity>
          </View>
          {imageData && (
            <View style={styles.imagePreview}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              <Text style={styles.imagePreviewText}>Image selected</Text>
            </View>
          )}
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Notes</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            placeholder="Additional notes"
            placeholderTextColor={COLORS.gray400}
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Uploading...' : 'Upload Report'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const FollowUpModal = ({ patientId, onClose, onCreate }: any) => {
  const [date, setDate] = useState('');
  const [doctor, setDoctor] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!date.trim()) {
      Alert.alert('Error', 'Please enter a date');
      return;
    }
    if (!doctor) {
      Alert.alert('Error', 'Please select a doctor');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        scheduled_date: date.trim(),
        doctor,
        notes: notes.trim(),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule follow-up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Schedule Follow-up</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Date *</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="e.g., 2026-07-20"
            placeholderTextColor={COLORS.gray400}
            value={date}
            onChangeText={setDate}
          />
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Doctor *</Text>
          {DOCTORS.slice(0, 6).map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.doctorOption,
                doctor === d && styles.doctorOptionActive,
              ]}
              onPress={() => setDoctor(d)}
            >
              <Ionicons
                name={doctor === d ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={doctor === d ? COLORS.primaryBlue : COLORS.gray400}
              />
              <Text style={[
                styles.doctorOptionText,
                doctor === d && styles.doctorOptionTextActive,
              ]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Notes</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            placeholder="Additional notes"
            placeholderTextColor={COLORS.gray400}
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Scheduling...' : 'Schedule Follow-up'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const AdmissionModal = ({ patientId, onClose, onCreate }: any) => {
  const [ward, setWard] = useState('');
  const [bed, setBed] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const availableBeds = ward ? BEDS_BY_WARD[ward] || [] : [];

  const handleSubmit = async () => {
    if (!ward) {
      Alert.alert('Error', 'Please select a ward');
      return;
    }
    if (!bed) {
      Alert.alert('Error', 'Please select a bed');
      return;
    }
    setLoading(true);
    try {
      await onCreate({
        patient_id: patientId,
        ward,
        bed,
        notes: notes.trim(),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to admit patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Admit to IPD</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Ward *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {WARDS.map((w) => (
              <TouchableOpacity
                key={w}
                style={[
                  styles.chipOption,
                  ward === w && styles.chipOptionActive,
                ]}
                onPress={() => {
                  setWard(w);
                  setBed('');
                }}
              >
                <Text style={[
                  styles.chipOptionText,
                  ward === w && styles.chipOptionTextActive,
                ]}>{w}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        {ward && (
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Bed *</Text>
            <View style={styles.bedsGrid}>
              {availableBeds.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[
                    styles.bedOption,
                    bed === b && styles.bedOptionActive,
                  ]}
                  onPress={() => setBed(b)}
                >
                  <Ionicons
                    name="bed"
                    size={20}
                    color={bed === b ? COLORS.primaryBlue : COLORS.gray400}
                  />
                  <Text style={[
                    styles.bedOptionText,
                    bed === b && styles.bedOptionTextActive,
                  ]}>{b}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        <View style={styles.modalField}>
          <Text style={styles.modalLabel}>Notes</Text>
          <TextInput
            style={[styles.modalInput, { height: 80 }]}
            placeholder="Admission notes"
            placeholderTextColor={COLORS.gray400}
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.modalSubmit, loading && styles.modalSubmitDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.modalSubmitText}>{loading ? 'Admitting...' : 'Confirm Admission'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const DevicePairingModal = ({ patientId, onClose, onPair }: any) => {
  const [step, setStep] = useState(1);
  const [hub, setHub] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePair = async () => {
    if (!hub || !deviceType || !deviceId.trim()) {
      Alert.alert('Error', 'Please complete all steps');
      return;
    }
    setLoading(true);
    try {
      await onPair({
        patient_id: patientId,
        hub_id: hub,
        device_type: deviceType,
        device_id: deviceId.trim(),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to pair device');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalInner}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Pair Device</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.modalBody}>
        {/* Step indicators */}
        <View style={styles.steps}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={styles.stepContainer}>
              <View style={[
                styles.stepCircle,
                step >= s && styles.stepCircleActive,
              ]}>
                <Text style={[
                  styles.stepNumber,
                  step >= s && styles.stepNumberActive,
                ]}>{s}</Text>
              </View>
              {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
            </View>
          ))}
        </View>

        {step === 1 && (
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Select HUB</Text>
            {DEVICE_HUBS.map((h) => (
              <TouchableOpacity
                key={h.id}
                style={[
                  styles.hubOption,
                  hub === h.id && styles.hubOptionActive,
                ]}
                onPress={() => {
                  setHub(h.id);
                  setStep(2);
                }}
              >
                <Ionicons
                  name="hardware-chip"
                  size={24}
                  color={hub === h.id ? COLORS.primaryBlue : COLORS.gray400}
                />
                <View style={styles.hubInfo}>
                  <Text style={[
                    styles.hubName,
                    hub === h.id && styles.hubNameActive,
                  ]}>{h.name}</Text>
                  <Text style={styles.hubId}>{h.id}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Select Device Type</Text>
            {DEVICE_TYPES.map((dt) => (
              <TouchableOpacity
                key={dt}
                style={[
                  styles.deviceTypeOption,
                  deviceType === dt && styles.deviceTypeOptionActive,
                ]}
                onPress={() => {
                  setDeviceType(dt);
                  setStep(3);
                }}
              >
                <Ionicons
                  name={deviceType === dt ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={deviceType === dt ? COLORS.primaryBlue : COLORS.gray400}
                />
                <Text style={[
                  styles.deviceTypeText,
                  deviceType === dt && styles.deviceTypeTextActive,
                ]}>{dt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 3 && (
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Enter Device ID or Scan QR</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter device ID"
              placeholderTextColor={COLORS.gray400}
              value={deviceId}
              onChangeText={setDeviceId}
            />
            <Text style={styles.orText}>or</Text>
            <TouchableOpacity style={styles.scanButton}>
              <Ionicons name="qr-code" size={24} color={COLORS.primaryBlue} />
              <Text style={styles.scanButtonText}>Scan QR Code</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      
      <View style={styles.modalFooter}>
        {step > 1 && (
          <TouchableOpacity
            style={styles.backStepButton}
            onPress={() => setStep(step - 1)}
          >
            <Text style={styles.backStepText}>Back</Text>
          </TouchableOpacity>
        )}
        {step === 3 && (
          <TouchableOpacity
            style={[styles.modalSubmit, { flex: 1 }, loading && styles.modalSubmitDisabled]}
            onPress={handlePair}
            disabled={loading}
          >
            <Text style={styles.modalSubmitText}>{loading ? 'Pairing...' : 'Pair Device'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
  },
  backButtonLarge: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primaryBlue,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  backButton: {
    padding: SPACING.sm,
  },
  patientHeader: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  patientName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  patientId: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  tabsContainer: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tabsContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.gray100,
  },
  tabActive: {
    backgroundColor: COLORS.opdBlue,
  },
  tabLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray500,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: COLORS.primaryBlue,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  infoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  tabTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  deviceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.opdBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  deviceButtonText: {
    color: COLORS.primaryBlue,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  symptomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  symptomName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  severityBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  severityText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  symptomDuration: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  symptomNotes: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
  symptomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  statusButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.gray100,
  },
  statusButtonActive: {
    backgroundColor: COLORS.ipdGreen,
  },
  statusButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statusButtonTextActive: {
    color: COLORS.success,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  vitalCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  vitalCardPlaceholder: {
    width: '47%',
  },
  vitalIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  vitalLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  vitalValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  vitalUnit: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  trendNote: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  trendSection: {
    marginBottom: SPACING.lg,
  },
  trendLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  trendValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendValue: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.gray100,
    marginHorizontal: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  trendNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  medHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  medName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  medDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  medDetail: {
    width: '45%',
  },
  medDetailLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  medDetailValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  medInstructions: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    fontStyle: 'italic',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  procHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  procName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  procStatusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  procStatusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  procCategory: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  procNotes: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
  },
  completeButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  consultInput: {
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    minHeight: 100,
  },
  saveButton: {
    backgroundColor: COLORS.primaryBlue,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportIcon: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.opdBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  reportTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  reportDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  reportNotes: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  historyInput: {
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  dispositionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  dispositionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  dispositionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  dispositionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dispositionInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  dispositionOptionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  dispositionOptionDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '90%',
  },
  modalInner: {
    maxHeight: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalBody: {
    padding: SPACING.lg,
    maxHeight: 400,
  },
  modalField: {
    marginBottom: SPACING.lg,
  },
  modalLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  modalInput: {
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  modalRow: {
    flexDirection: 'row',
  },
  modalSubmit: {
    backgroundColor: COLORS.primaryBlue,
    margin: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  modalSubmitDisabled: {
    opacity: 0.7,
  },
  modalSubmitText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  suggestions: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.xs,
    ...SHADOWS.md,
  },
  suggestionItem: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  suggestionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  severityOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  severityOption: {
    flex: 1,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  severityOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  severityOptionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  severityOptionTextActive: {
    color: COLORS.primaryBlue,
  },
  smallSelect: {
    flexDirection: 'row',
  },
  smallOption: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
  },
  smallOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  smallOptionText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  smallOptionTextActive: {
    color: COLORS.primaryBlue,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  chipOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
  },
  chipOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  chipOptionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  chipOptionTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  categoryOption: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  categoryOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  categoryOptionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  categoryOptionTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  procedureOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  procedureOptionActive: {},
  procedureOptionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  procedureOptionTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.opdBlue,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  uploadButtonText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  imagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.ipdGreen,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  imagePreviewText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.success,
    fontWeight: '600',
  },
  doctorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  doctorOptionActive: {},
  doctorOptionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  doctorOptionTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  bedsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  bedOption: {
    width: '30%',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
  },
  bedOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  bedOptionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  bedOptionTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  steps: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  stepNumber: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  stepNumberActive: {
    color: COLORS.white,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.gray200,
    marginHorizontal: SPACING.xs,
  },
  stepLineActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  hubOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  hubOptionActive: {
    backgroundColor: COLORS.opdBlue,
  },
  hubInfo: {
    marginLeft: SPACING.md,
  },
  hubName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  hubNameActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  hubId: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  deviceTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  deviceTypeOptionActive: {},
  deviceTypeText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  deviceTypeTextActive: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  orText: {
    textAlign: 'center',
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginVertical: SPACING.md,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.opdBlue,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  scanButtonText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  backStepButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.gray100,
  },
  backStepText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
