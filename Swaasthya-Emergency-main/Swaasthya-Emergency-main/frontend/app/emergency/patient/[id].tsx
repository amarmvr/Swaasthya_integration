import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Alert, KeyboardAvoidingView, Platform, Keyboard, FlatList, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, FontSize, Radius, Shadows, getZoneColor, getZoneShortLabel } from '../../../src/theme';
import { useStore } from '../../../src/data/store';
import { PatientStatus } from '../../../src/data/patients';

const tabs = [
  { key: 'profile', label: 'Profile', icon: 'person-outline' as const },
  { key: 'vitals', label: 'Vitals', icon: 'pulse-outline' as const },
  { key: 'notes', label: 'Notes', icon: 'document-text-outline' as const },
  { key: 'treatment', label: 'Treatment', icon: 'bandage-outline' as const },
  { key: 'procedures', label: 'Procedures', icon: 'cut-outline' as const },
  { key: 'consultation', label: 'Consult', icon: 'people-outline' as const },
  { key: 'reports', label: 'Reports', icon: 'camera-outline' as const },
  { key: 'history', label: 'History', icon: 'time-outline' as const },
  { key: 'disposition', label: 'Dispose', icon: 'exit-outline' as const },
];

const statusOptions: PatientStatus[] = ['Under Evaluation', 'Stabilizing', 'Critical', 'Ready for Transfer', 'Discharged'];

const dispositionOptions = [
  { key: 'icu', label: 'Transfer to ICU', icon: 'bed-outline' as const, color: Colors.zones.red },
  { key: 'ward', label: 'Admit to Ward', icon: 'business-outline' as const, color: Colors.zones.yellow },
  { key: 'ot', label: 'Send to OT', icon: 'cut-outline' as const, color: Colors.text.primary },
  { key: 'discharge', label: 'Discharge', icon: 'checkmark-circle-outline' as const, color: Colors.zones.green },
  { key: 'transfer', label: 'Transfer Out', icon: 'car-outline' as const, color: Colors.primary },
];

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(ts: string) {
  const d = new Date(ts);
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function PatientRecord() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const store = useStore();
  const patient = store.getPatient(id!);
  const [activeTab, setActiveTab] = useState('profile');
  const [showStatusModal, setShowStatusModal] = useState(false);

  // Vitals form
  const [bp, setBp] = useState('');
  const [pulse, setPulse] = useState('');
  const [rr, setRr] = useState('');
  const [temp, setTemp] = useState('');
  const [spo2, setSpo2] = useState('');

  // Notes form
  const [noteType, setNoteType] = useState<'symptom' | 'observation' | 'note'>('note');
  const [noteContent, setNoteContent] = useState('');

  // Treatment form
  const [treatType, setTreatType] = useState<'medication' | 'iv_fluid' | 'note'>('medication');
  const [treatContent, setTreatContent] = useState('');

  // Procedure form
  const [procName, setProcName] = useState('');
  const [procNotes, setProcNotes] = useState('');

  // Consultation form
  const [consultSpecialist, setConsultSpecialist] = useState('');
  const [consultNotes, setConsultNotes] = useState('');

  if (!patient) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.text.tertiary} />
          <Text style={styles.emptyTitle}>Patient not found</Text>
          <TouchableOpacity testID="go-back-btn" style={styles.primaryBtn} onPress={() => router.back()}>
            <Text style={styles.primaryBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const zoneColor = getZoneColor(patient.zone);

  const saveVitals = () => {
    if (!bp || !pulse || !rr || !temp || !spo2) {
      Alert.alert('Missing Fields', 'Please fill in all vital signs');
      return;
    }
    store.addVital(patient.id, { bloodPressure: bp, pulse, respiratoryRate: rr, temperature: temp, spo2 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setBp(''); setPulse(''); setRr(''); setTemp(''); setSpo2('');
    Keyboard.dismiss();
    Alert.alert('Saved', 'Vitals recorded successfully');
  };

  const saveNote = () => {
    if (!noteContent.trim()) return;
    store.addNote(patient.id, { type: noteType, content: noteContent.trim() });
    setNoteContent('');
    Keyboard.dismiss();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveTreatment = () => {
    if (!treatContent.trim()) return;
    store.addTreatment(patient.id, { type: treatType, content: treatContent.trim() });
    setTreatContent('');
    Keyboard.dismiss();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveProcedure = () => {
    if (!procName.trim()) return;
    store.addProcedure(patient.id, { name: procName.trim(), notes: procNotes.trim() });
    setProcName(''); setProcNotes('');
    Keyboard.dismiss();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveConsultation = () => {
    if (!consultSpecialist.trim()) return;
    store.addConsultation(patient.id, { specialist: consultSpecialist.trim(), notes: consultNotes.trim() });
    setConsultSpecialist(''); setConsultNotes('');
    Keyboard.dismiss();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const captureReport = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to capture reports');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true });
    if (!result.canceled && result.assets[0]) {
      store.addReport(patient.id, { name: `Report ${patient.reports.length + 1}`, imageUri: result.assets[0].uri });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const uploadReport = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true });
    if (!result.canceled && result.assets[0]) {
      store.addReport(patient.id, { name: `Report ${patient.reports.length + 1}`, imageUri: result.assets[0].uri });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleDisposition = (opt: typeof dispositionOptions[0]) => {
    Alert.alert(
      'Confirm Disposition',
      `Are you sure you want to "${opt.label}" for ${patient.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            store.disposePatient(patient.id, opt.key);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Done', `${patient.name} — ${opt.label}`, [
              { text: 'OK', onPress: () => router.back() },
            ]);
          },
        },
      ]
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab patient={patient} zoneColor={zoneColor} />;
      case 'vitals':
        return (
          <VitalsTab
            patient={patient} bp={bp} pulse={pulse} rr={rr} temp={temp} spo2={spo2}
            setBp={setBp} setPulse={setPulse} setRr={setRr} setTemp={setTemp} setSpo2={setSpo2}
            onSave={saveVitals}
          />
        );
      case 'notes':
        return (
          <NotesTab
            patient={patient} noteType={noteType} noteContent={noteContent}
            setNoteType={setNoteType} setNoteContent={setNoteContent} onSave={saveNote}
          />
        );
      case 'treatment':
        return (
          <TreatmentTab
            patient={patient} treatType={treatType} treatContent={treatContent}
            setTreatType={setTreatType} setTreatContent={setTreatContent} onSave={saveTreatment}
          />
        );
      case 'procedures':
        return (
          <ProceduresTab
            patient={patient} procName={procName} procNotes={procNotes}
            setProcName={setProcName} setProcNotes={setProcNotes} onSave={saveProcedure}
          />
        );
      case 'consultation':
        return (
          <ConsultationTab
            patient={patient} specialist={consultSpecialist} notes={consultNotes}
            setSpecialist={setConsultSpecialist} setNotes={setConsultNotes} onSave={saveConsultation}
          />
        );
      case 'reports':
        return <ReportsTab patient={patient} onCapture={captureReport} onUpload={uploadReport} />;
      case 'history':
        return <HistoryTab patient={patient} />;
      case 'disposition':
        return <DispositionTab patient={patient} onDispose={handleDisposition} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="patient-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <View style={[styles.zoneIndicator, { backgroundColor: zoneColor }]}>
            <Text style={styles.zoneText}>{getZoneShortLabel(patient.zone)}</Text>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.headerName} numberOfLines={1}>{patient.name}</Text>
            <Text style={styles.headerId}>{patient.patientId}</Text>
          </View>
          <TouchableOpacity testID="change-status-btn" style={styles.statusPill} onPress={() => setShowStatusModal(true)}>
            <Text style={styles.statusPillText}>{patient.status}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Tab bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabBarContent}>
          {tabs.map((t) => {
            const active = activeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                testID={`tab-${t.key}`}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setActiveTab(t.key)}
              >
                <Ionicons name={t.icon} size={18} color={active ? Colors.primary : Colors.text.tertiary} />
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Tab content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {renderTabContent()}
          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Status Modal */}
        <Modal visible={showStatusModal} transparent animationType="fade">
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowStatusModal(false)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update Status</Text>
              {statusOptions.map((s) => (
                <TouchableOpacity
                  key={s}
                  testID={`status-${s}`}
                  style={[styles.modalOption, patient.status === s && styles.modalOptionActive]}
                  onPress={() => {
                    store.updatePatientStatus(patient.id, s);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setShowStatusModal(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, patient.status === s && styles.modalOptionTextActive]}>{s}</Text>
                  {patient.status === s && <Ionicons name="checkmark" size={20} color={Colors.primary} />}
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ============ PROFILE TAB ============
function ProfileTab({ patient, zoneColor }: { patient: any; zoneColor: string }) {
  return (
    <View style={styles.tabContent}>
      <View style={[styles.profileHeader, { borderLeftColor: zoneColor, borderLeftWidth: 4 }]}>
        <View style={[styles.profileAvatar, { backgroundColor: `${zoneColor}20` }]}>
          <Ionicons name="person" size={40} color={zoneColor} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{patient.name}</Text>
          <Text style={styles.profileMeta}>{patient.patientId}</Text>
          <Text style={styles.profileMeta}>{patient.age} years / {patient.gender}</Text>
        </View>
      </View>

      <SectionCard title="Zone Assignment">
        <View style={[styles.zoneBanner, { backgroundColor: `${zoneColor}15` }]}>
          <Ionicons name="shield-checkmark" size={24} color={zoneColor} />
          <Text style={[styles.zoneBannerText, { color: zoneColor }]}>
            {patient.zone.charAt(0).toUpperCase() + patient.zone.slice(1)} Zone — {getZoneShortLabel(patient.zone)}
          </Text>
        </View>
      </SectionCard>

      <SectionCard title="Chief Complaint">
        <Text style={styles.infoValue}>{patient.chiefComplaint}</Text>
      </SectionCard>

      <SectionCard title="Current Status">
        <View style={[styles.statusIndicator, { backgroundColor: `${zoneColor}15` }]}>
          <Text style={[styles.statusIndicatorText, { color: zoneColor }]}>{patient.status}</Text>
        </View>
      </SectionCard>

      <SectionCard title="Arrival">
        <Text style={styles.infoValue}>{formatDate(patient.arrivalTime)} at {formatTime(patient.arrivalTime)}</Text>
      </SectionCard>
    </View>
  );
}

// ============ VITALS TAB ============
function VitalsTab({ patient, bp, pulse, rr, temp, spo2, setBp, setPulse, setRr, setTemp, setSpo2, onSave }: any) {
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Record New Vitals">
        <View style={styles.formRow}>
          <FormField label="Blood Pressure" placeholder="120/80" value={bp} onChangeText={setBp} testId="input-bp" />
          <FormField label="Pulse (bpm)" placeholder="80" value={pulse} onChangeText={setPulse} keyboardType="numeric" testId="input-pulse" />
        </View>
        <View style={styles.formRow}>
          <FormField label="Resp. Rate" placeholder="16" value={rr} onChangeText={setRr} keyboardType="numeric" testId="input-rr" />
          <FormField label="Temp (°C)" placeholder="36.5" value={temp} onChangeText={setTemp} keyboardType="numeric" testId="input-temp" />
        </View>
        <FormField label="SpO₂ (%)" placeholder="98" value={spo2} onChangeText={setSpo2} keyboardType="numeric" testId="input-spo2" />
        <TouchableOpacity testID="save-vitals-btn" style={styles.primaryBtn} onPress={onSave}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Save Vitals</Text>
        </TouchableOpacity>
      </SectionCard>

      <Text style={styles.historyTitle}>Vitals History</Text>
      {patient.vitals.map((v: any) => (
        <View key={v.id} style={[styles.historyCard, Shadows.sm]}>
          <Text style={styles.historyTime}>{formatTime(v.timestamp)} — {formatDate(v.timestamp)}</Text>
          <View style={styles.vitalsGrid}>
            <VitalDisplay label="BP" value={v.bloodPressure} icon="heart-outline" />
            <VitalDisplay label="HR" value={`${v.pulse} bpm`} icon="pulse-outline" />
            <VitalDisplay label="RR" value={`${v.respiratoryRate}/min`} icon="fitness-outline" />
            <VitalDisplay label="Temp" value={`${v.temperature}°C`} icon="thermometer-outline" />
            <VitalDisplay label="SpO₂" value={`${v.spo2}%`} icon="water-outline" danger={parseInt(v.spo2) < 92} />
          </View>
        </View>
      ))}
      {patient.vitals.length === 0 && <Text style={styles.noData}>No vitals recorded yet</Text>}
    </View>
  );
}

function VitalDisplay({ label, value, icon, danger }: { label: string; value: string; icon: any; danger?: boolean }) {
  return (
    <View style={[styles.vitalBox, danger && { borderColor: Colors.error }]}>
      <Ionicons name={icon} size={16} color={danger ? Colors.error : Colors.primary} />
      <Text style={styles.vitalBoxLabel}>{label}</Text>
      <Text style={[styles.vitalBoxValue, danger && { color: Colors.error }]}>{value}</Text>
    </View>
  );
}

// ============ NOTES TAB ============
function NotesTab({ patient, noteType, noteContent, setNoteType, setNoteContent, onSave }: any) {
  const types: Array<{ key: 'symptom' | 'observation' | 'note'; label: string }> = [
    { key: 'symptom', label: 'Symptom' },
    { key: 'observation', label: 'Observation' },
    { key: 'note', label: 'Note' },
  ];
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Add Note">
        <View style={styles.chipRow}>
          {types.map((t) => (
            <TouchableOpacity
              key={t.key}
              testID={`note-type-${t.key}`}
              style={[styles.chip, noteType === t.key && styles.chipActive]}
              onPress={() => setNoteType(t.key)}
            >
              <Text style={[styles.chipText, noteType === t.key && styles.chipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          testID="note-input"
          style={styles.textArea}
          placeholder="Enter clinical note..."
          placeholderTextColor={Colors.text.tertiary}
          value={noteContent}
          onChangeText={setNoteContent}
          multiline
          numberOfLines={4}
        />
        <TouchableOpacity testID="save-note-btn" style={styles.primaryBtn} onPress={onSave}>
          <Text style={styles.primaryBtnText}>Save Note</Text>
        </TouchableOpacity>
      </SectionCard>

      <Text style={styles.historyTitle}>Notes History</Text>
      {patient.notes.map((n: any) => (
        <View key={n.id} style={[styles.historyCard, Shadows.sm]}>
          <View style={styles.historyCardHeader}>
            <View style={styles.typeBadge}><Text style={styles.typeBadgeText}>{n.type}</Text></View>
            <Text style={styles.historyTime}>{formatTime(n.timestamp)}</Text>
          </View>
          <Text style={styles.historyContent}>{n.content}</Text>
        </View>
      ))}
      {patient.notes.length === 0 && <Text style={styles.noData}>No notes recorded yet</Text>}
    </View>
  );
}

// ============ TREATMENT TAB ============
function TreatmentTab({ patient, treatType, treatContent, setTreatType, setTreatContent, onSave }: any) {
  const types: Array<{ key: 'medication' | 'iv_fluid' | 'note'; label: string }> = [
    { key: 'medication', label: 'Medication' },
    { key: 'iv_fluid', label: 'IV Fluid' },
    { key: 'note', label: 'Note' },
  ];
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Record Treatment">
        <View style={styles.chipRow}>
          {types.map((t) => (
            <TouchableOpacity
              key={t.key}
              testID={`treat-type-${t.key}`}
              style={[styles.chip, treatType === t.key && styles.chipActive]}
              onPress={() => setTreatType(t.key)}
            >
              <Text style={[styles.chipText, treatType === t.key && styles.chipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          testID="treatment-input"
          style={styles.textArea}
          placeholder={treatType === 'medication' ? 'e.g., Aspirin 300mg — STAT' : treatType === 'iv_fluid' ? 'e.g., NS 500ml IV' : 'Treatment note...'}
          placeholderTextColor={Colors.text.tertiary}
          value={treatContent}
          onChangeText={setTreatContent}
          multiline
          numberOfLines={3}
        />
        <TouchableOpacity testID="save-treatment-btn" style={styles.primaryBtn} onPress={onSave}>
          <Text style={styles.primaryBtnText}>Save Treatment</Text>
        </TouchableOpacity>
      </SectionCard>

      <Text style={styles.historyTitle}>Treatment History</Text>
      {patient.treatments.map((t: any) => (
        <View key={t.id} style={[styles.historyCard, Shadows.sm]}>
          <View style={styles.historyCardHeader}>
            <View style={[styles.typeBadge, t.type === 'iv_fluid' && { backgroundColor: '#E0F7FA' }]}>
              <Text style={[styles.typeBadgeText, t.type === 'iv_fluid' && { color: '#00ACC1' }]}>{t.type === 'iv_fluid' ? 'IV Fluid' : t.type}</Text>
            </View>
            <Text style={styles.historyTime}>{formatTime(t.timestamp)}</Text>
          </View>
          <Text style={styles.historyContent}>{t.content}</Text>
        </View>
      ))}
      {patient.treatments.length === 0 && <Text style={styles.noData}>No treatments recorded yet</Text>}
    </View>
  );
}

// ============ PROCEDURES TAB ============
function ProceduresTab({ patient, procName, procNotes, setProcName, setProcNotes, onSave }: any) {
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Record Procedure">
        <FormField label="Procedure Name" placeholder="e.g., Wound debridement" value={procName} onChangeText={setProcName} testId="proc-name" />
        <TextInput
          testID="proc-notes"
          style={styles.textArea}
          placeholder="Procedure notes..."
          placeholderTextColor={Colors.text.tertiary}
          value={procNotes}
          onChangeText={setProcNotes}
          multiline
          numberOfLines={3}
        />
        <TouchableOpacity testID="save-procedure-btn" style={styles.primaryBtn} onPress={onSave}>
          <Text style={styles.primaryBtnText}>Save Procedure</Text>
        </TouchableOpacity>
      </SectionCard>

      <Text style={styles.historyTitle}>Procedures History</Text>
      {patient.procedures.map((p: any) => (
        <View key={p.id} style={[styles.historyCard, Shadows.sm]}>
          <Text style={styles.historyCardTitle}>{p.name}</Text>
          <Text style={styles.historyTime}>{formatTime(p.timestamp)} — {formatDate(p.timestamp)}</Text>
          {p.notes ? <Text style={styles.historyContent}>{p.notes}</Text> : null}
        </View>
      ))}
      {patient.procedures.length === 0 && <Text style={styles.noData}>No procedures recorded yet</Text>}
    </View>
  );
}

// ============ CONSULTATION TAB ============
function ConsultationTab({ patient, specialist, notes, setSpecialist, setNotes, onSave }: any) {
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Record Consultation">
        <FormField label="Specialist / Department" placeholder="e.g., Cardiology" value={specialist} onChangeText={setSpecialist} testId="consult-specialist" />
        <TextInput
          testID="consult-notes"
          style={styles.textArea}
          placeholder="Consultation notes..."
          placeholderTextColor={Colors.text.tertiary}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />
        <TouchableOpacity testID="save-consultation-btn" style={styles.primaryBtn} onPress={onSave}>
          <Text style={styles.primaryBtnText}>Save Consultation</Text>
        </TouchableOpacity>
      </SectionCard>

      <Text style={styles.historyTitle}>Consultation History</Text>
      {patient.consultations.map((c: any) => (
        <View key={c.id} style={[styles.historyCard, Shadows.sm]}>
          <View style={styles.historyCardHeader}>
            <View style={styles.typeBadge}><Text style={styles.typeBadgeText}>{c.specialist}</Text></View>
            <Text style={styles.historyTime}>{formatTime(c.timestamp)}</Text>
          </View>
          <Text style={styles.historyContent}>{c.notes}</Text>
        </View>
      ))}
      {patient.consultations.length === 0 && <Text style={styles.noData}>No consultations recorded yet</Text>}
    </View>
  );
}

// ============ REPORTS TAB ============
function ReportsTab({ patient, onCapture, onUpload }: any) {
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Capture / Upload Report">
        <View style={styles.reportBtns}>
          <TouchableOpacity testID="capture-report-btn" style={[styles.reportBtn, { backgroundColor: Colors.zones.redBg }]} onPress={onCapture}>
            <Ionicons name="camera" size={28} color={Colors.zones.red} />
            <Text style={[styles.reportBtnText, { color: Colors.zones.red }]}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="upload-report-btn" style={[styles.reportBtn, { backgroundColor: '#E8F0FE' }]} onPress={onUpload}>
            <Ionicons name="cloud-upload" size={28} color={Colors.primary} />
            <Text style={[styles.reportBtnText, { color: Colors.primary }]}>Upload</Text>
          </TouchableOpacity>
        </View>
      </SectionCard>

      <Text style={styles.historyTitle}>Captured Reports</Text>
      {patient.reports.map((r: any) => (
        <View key={r.id} style={[styles.historyCard, Shadows.sm]}>
          <View style={styles.historyCardHeader}>
            <Ionicons name="document-attach" size={20} color={Colors.primary} />
            <Text style={styles.historyCardTitle}>{r.name}</Text>
          </View>
          <Text style={styles.historyTime}>{formatTime(r.timestamp)} — {formatDate(r.timestamp)}</Text>
        </View>
      ))}
      {patient.reports.length === 0 && <Text style={styles.noData}>No reports captured yet</Text>}
    </View>
  );
}

// ============ HISTORY TAB ============
function HistoryTab({ patient }: any) {
  const history = patient.medicalHistory;
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Past Conditions">
        {history.conditions.length > 0 ? history.conditions.map((c: string, i: number) => (
          <View key={i} style={styles.historyItem}>
            <Ionicons name="ellipse" size={8} color={Colors.primary} />
            <Text style={styles.historyItemText}>{c}</Text>
          </View>
        )) : <Text style={styles.noData}>None recorded</Text>}
      </SectionCard>

      <SectionCard title="Allergies">
        {history.allergies.length > 0 ? history.allergies.map((a: string, i: number) => (
          <View key={i} style={styles.historyItem}>
            <Ionicons name="warning" size={14} color={Colors.error} />
            <Text style={[styles.historyItemText, { color: Colors.error }]}>{a}</Text>
          </View>
        )) : <Text style={styles.noData}>No known allergies</Text>}
      </SectionCard>

      <SectionCard title="Risk Factors">
        {history.riskFactors.length > 0 ? history.riskFactors.map((r: string, i: number) => (
          <View key={i} style={styles.historyItem}>
            <Ionicons name="alert-circle" size={14} color={Colors.warning} />
            <Text style={styles.historyItemText}>{r}</Text>
          </View>
        )) : <Text style={styles.noData}>No risk factors identified</Text>}
      </SectionCard>
    </View>
  );
}

// ============ DISPOSITION TAB ============
function DispositionTab({ patient, onDispose }: any) {
  return (
    <View style={styles.tabContent}>
      <SectionCard title="Final Patient Outcome">
        <Text style={styles.dispSub}>Select disposition for {patient.name}</Text>
        {dispositionOptions.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            testID={`dispose-${opt.key}`}
            style={[styles.dispOption, { borderLeftColor: opt.color, borderLeftWidth: 4 }]}
            onPress={() => onDispose(opt)}
            activeOpacity={0.7}
          >
            <View style={[styles.dispIconWrap, { backgroundColor: `${opt.color}20` }]}>
              <Ionicons name={opt.icon} size={24} color={opt.color} />
            </View>
            <Text style={styles.dispLabel}>{opt.label}</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </SectionCard>
    </View>
  );
}

// ============ SHARED COMPONENTS ============
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={[styles.sectionCard, Shadows.sm]}>
      <Text style={styles.sectionCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function FormField({ label, placeholder, value, onChangeText, keyboardType, testId }: any) {
  return (
    <View style={styles.formField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        testID={testId}
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.text.tertiary}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: Spacing.sm },
  zoneIndicator: {
    paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.sm, marginHorizontal: Spacing.xs,
  },
  zoneText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  headerCenter: { flex: 1, marginLeft: Spacing.xs },
  headerName: { fontSize: FontSize.base, fontWeight: '700', color: Colors.text.primary },
  headerId: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    backgroundColor: '#EFF6FF', borderRadius: Radius.full,
  },
  statusPillText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600' },
  tabBar: {
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
    maxHeight: 52,
  },
  tabBarContent: { paddingHorizontal: Spacing.sm, gap: 2 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabLabel: { fontSize: FontSize.xs, color: Colors.text.tertiary, fontWeight: '500' },
  tabLabelActive: { color: Colors.primary, fontWeight: '600' },
  content: { flex: 1 },
  tabContent: { padding: Spacing.lg },
  // Profile
  profileHeader: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  profileAvatar: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.lg,
  },
  profileInfo: { flex: 1 },
  profileName: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text.primary },
  profileMeta: { fontSize: FontSize.sm, color: Colors.text.secondary, marginTop: 2 },
  zoneBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.md, borderRadius: Radius.md,
  },
  zoneBannerText: { fontSize: FontSize.base, fontWeight: '700' },
  statusIndicator: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.md, alignSelf: 'flex-start',
  },
  statusIndicatorText: { fontSize: FontSize.base, fontWeight: '700' },
  infoValue: { fontSize: FontSize.sm, color: Colors.text.primary, lineHeight: 22 },
  // Section Card
  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  sectionCardTitle: { fontSize: FontSize.base, fontWeight: '700', color: Colors.text.primary, marginBottom: Spacing.md },
  // Forms
  formRow: { flexDirection: 'row', gap: Spacing.md },
  formField: { flex: 1, marginBottom: Spacing.md },
  fieldLabel: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text.secondary, marginBottom: Spacing.xs },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 44,
    fontSize: FontSize.base, color: Colors.text.primary,
  },
  textArea: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: Spacing.md, minHeight: 80,
    fontSize: FontSize.base, color: Colors.text.primary, textAlignVertical: 'top', marginBottom: Spacing.md,
  },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primary, borderRadius: Radius.md, height: 48,
  },
  primaryBtnText: { color: '#fff', fontSize: FontSize.base, fontWeight: '600' },
  // Chips
  chipRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.xs, color: Colors.text.secondary, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  // History
  historyTitle: {
    fontSize: FontSize.base, fontWeight: '700', color: Colors.text.primary, marginBottom: Spacing.md,
  },
  historyCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md,
  },
  historyCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  historyCardTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text.primary },
  historyTime: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  historyContent: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 20, marginTop: Spacing.xs },
  typeBadge: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  typeBadgeText: { fontSize: 11, fontWeight: '600', color: Colors.primary, textTransform: 'capitalize' },
  // Vitals
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
  vitalBox: {
    flex: 1, minWidth: '28%', backgroundColor: Colors.background,
    borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  vitalBoxLabel: { fontSize: 10, color: Colors.text.tertiary, marginTop: 2 },
  vitalBoxValue: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text.primary, marginTop: 2 },
  // Reports
  reportBtns: { flexDirection: 'row', gap: Spacing.lg },
  reportBtn: {
    flex: 1, aspectRatio: 1.5, borderRadius: Radius.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  reportBtnText: { fontSize: FontSize.sm, fontWeight: '600', marginTop: Spacing.xs },
  // Medical History
  historyItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xs },
  historyItemText: { fontSize: FontSize.sm, color: Colors.text.primary },
  // Disposition
  dispSub: { fontSize: FontSize.sm, color: Colors.text.secondary, marginBottom: Spacing.lg },
  dispOption: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.background, borderRadius: Radius.lg,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  dispIconWrap: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  dispLabel: { flex: 1, fontSize: FontSize.base, fontWeight: '600', color: Colors.text.primary },
  noData: { fontSize: FontSize.sm, color: Colors.text.tertiary, fontStyle: 'italic', textAlign: 'center', paddingVertical: Spacing.lg },
  // Empty state
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxxl },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text.secondary, marginTop: Spacing.lg, marginBottom: Spacing.lg },
  // Status modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    padding: Spacing.xxl, paddingBottom: Spacing.xxxxl,
  },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text.primary, marginBottom: Spacing.lg },
  modalOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  modalOptionActive: { backgroundColor: '#EFF6FF', marginHorizontal: -Spacing.md, paddingHorizontal: Spacing.md, borderRadius: Radius.md },
  modalOptionText: { fontSize: FontSize.base, color: Colors.text.primary },
  modalOptionTextActive: { color: Colors.primary, fontWeight: '600' },
});
