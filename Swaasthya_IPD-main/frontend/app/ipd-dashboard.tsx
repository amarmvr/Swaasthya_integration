import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { StatCard } from '../src/components/StatCard';
import { QuickActionButton } from '../src/components/QuickActionButton';
import { useIPDStore } from '../src/store/ipdStore';
import { Patient } from '../src/constants/data';
import { format } from 'date-fns';

const WARDS = [
  'Cardiology Ward',
  'General Surgery',
  'Pulmonology Ward',
  'Medicine Ward',
  'Orthopedic Ward',
  'Neurology Ward',
];

const GENDERS = ['Male', 'Female', 'Other'] as const;

export default function IPDDashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { wardStats, patients, alerts, addPatient } = useIPDStore();
  const activeAlerts = alerts.filter((a) => !a.dismissed);
  const criticalCount = patients.filter((p) => p.status === 'Critical').length;
  const pendingDischarges = patients.filter((p) => p.status === 'Ready for Discharge').length;

  const [showAddModal, setShowAddModal] = useState(false);
  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    gender: 'Male' as Patient['gender'],
    diagnosis: '',
    ward: '',
    bedNumber: '',
    contactNumber: '',
    emergencyContact: '',
    bloodGroup: '',
    attendingDoctor: 'Dr. Nikita',
  });

  const handleAddPatient = () => {
    if (!patientForm.name || !patientForm.age || !patientForm.diagnosis || !patientForm.ward || !patientForm.bedNumber) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    addPatient({
      name: patientForm.name,
      age: parseInt(patientForm.age),
      gender: patientForm.gender,
      diagnosis: patientForm.diagnosis,
      ward: patientForm.ward,
      bedNumber: patientForm.bedNumber,
      admissionDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'Stable',
      contactNumber: patientForm.contactNumber || 'N/A',
      emergencyContact: patientForm.emergencyContact || 'N/A',
      bloodGroup: patientForm.bloodGroup || 'Unknown',
      allergies: [],
      medicalHistory: [],
      riskFactors: [],
      attendingDoctor: patientForm.attendingDoctor,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Success', 'Patient admitted successfully');
    setShowAddModal(false);
    setPatientForm({
      name: '',
      age: '',
      gender: 'Male',
      diagnosis: '',
      ward: '',
      bedNumber: '',
      contactNumber: '',
      emergencyContact: '',
      bloodGroup: '',
      attendingDoctor: 'Dr. Nikita',
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header
        title="Inpatient Department"
        showBack
        notificationCount={activeAlerts.length}
        onNotificationPress={() => router.push('/alerts')}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Ward Overview Section */}
        <Text style={styles.sectionTitle}>Ward Overview</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, SHADOWS.md]}>
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="bed" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.statValue}>{wardStats.totalBeds}</Text>
            <Text style={styles.statLabel}>Total Beds</Text>
          </View>
          <View style={[styles.statCard, SHADOWS.md]}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="bed" size={24} color="#F57C00" />
            </View>
            <Text style={styles.statValue}>{wardStats.occupiedBeds}</Text>
            <Text style={styles.statLabel}>Occupied</Text>
          </View>
          <View style={[styles.statCard, SHADOWS.md]}>
            <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="checkmark-circle" size={24} color="#2E7D32" />
            </View>
            <Text style={styles.statValue}>{wardStats.availableBeds}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCardWide, SHADOWS.md, { borderLeftColor: COLORS.critical }]}>
            <Ionicons name="warning" size={24} color={COLORS.critical} />
            <View style={styles.statCardContent}>
              <Text style={[styles.statValue, { color: COLORS.critical }]}>{criticalCount}</Text>
              <Text style={styles.statLabel}>Critical Patients</Text>
            </View>
          </View>
          <View style={[styles.statCardWide, SHADOWS.md, { borderLeftColor: COLORS.readyForDischarge }]}>
            <Ionicons name="exit-outline" size={24} color={COLORS.readyForDischarge} />
            <View style={styles.statCardContent}>
              <Text style={[styles.statValue, { color: COLORS.readyForDischarge }]}>{pendingDischarges}</Text>
              <Text style={styles.statLabel}>Pending Discharges</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <QuickActionButton
            icon="people"
            label="Patient List"
            onPress={() => router.push('/patient-list')}
            color={COLORS.primary}
          />
          <QuickActionButton
            icon="bed"
            label="Bed Mgmt"
            onPress={() => router.push('/bed-management')}
            color="#F57C00"
          />
          <QuickActionButton
            icon="document-text"
            label="Reports"
            onPress={() => router.push('/ward-reports')}
            color="#2E7D32"
          />
          <QuickActionButton
            icon="cube"
            label="Resources"
            onPress={() => router.push('/ward-resources')}
            color="#7B1FA2"
          />
        </View>

        {/* Recent Alerts */}
        {activeAlerts.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Alerts</Text>
              <TouchableOpacity onPress={() => router.push('/alerts')}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>
            {activeAlerts.slice(0, 3).map((alert) => (
              <View key={alert.id} style={[styles.alertCard, SHADOWS.sm]}>
                <View style={[
                  styles.alertIcon,
                  { backgroundColor: alert.type === 'critical_status' ? '#FFEBEE' : '#FFF3E0' }
                ]}>
                  <Ionicons
                    name={alert.type === 'vital_abnormal' ? 'pulse' : alert.type === 'device_disconnect' ? 'wifi-outline' : 'warning'}
                    size={20}
                    color={alert.type === 'critical_status' ? COLORS.critical : '#F57C00'}
                  />
                </View>
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>{alert.patientName}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
              </View>
            ))}
          </>
        )}

        {/* Critical Patients Preview */}
        {criticalCount > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Critical Patients</Text>
              <TouchableOpacity onPress={() => router.push('/patient-list?filter=Critical')}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>
            {patients
              .filter((p) => p.status === 'Critical')
              .slice(0, 2)
              .map((patient) => (
                <TouchableOpacity
                  key={patient.id}
                  style={[styles.criticalPatientCard, SHADOWS.sm]}
                  onPress={() => router.push(`/patient/${patient.id}`)}
                >
                  <View style={styles.criticalIndicator} />
                  <View style={styles.criticalContent}>
                    <Text style={styles.criticalName}>{patient.name}</Text>
                    <Text style={styles.criticalInfo}>
                      {patient.bedNumber} • {patient.diagnosis}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
                </TouchableOpacity>
              ))}
          </>
        )}
      </ScrollView>

      {/* Home Button */}
      <TouchableOpacity
        style={[styles.homeButton, { bottom: insets.bottom + SPACING.md }]}
        onPress={() => router.push('/')}
      >
        <Ionicons name="home" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* Add Patient FAB */}
      <TouchableOpacity
        style={[styles.addPatientButton, { bottom: insets.bottom + SPACING.md }]}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="person-add" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* Add Patient Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + SPACING.md }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Admit Patient</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.darkGray} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Patient Name *</Text>
              <TextInput
                style={styles.input}
                value={patientForm.name}
                onChangeText={(text) => setPatientForm({ ...patientForm, name: text })}
                placeholder="Enter patient name"
              />

              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <Text style={styles.inputLabel}>Age *</Text>
                  <TextInput
                    style={styles.input}
                    value={patientForm.age}
                    onChangeText={(text) => setPatientForm({ ...patientForm, age: text })}
                    placeholder="Age"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputHalf}>
                  <Text style={styles.inputLabel}>Gender *</Text>
                  <View style={styles.genderRow}>
                    {GENDERS.map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[
                          styles.genderChip,
                          patientForm.gender === g && styles.genderChipActive
                        ]}
                        onPress={() => setPatientForm({ ...patientForm, gender: g })}
                      >
                        <Text style={[
                          styles.genderChipText,
                          patientForm.gender === g && styles.genderChipTextActive
                        ]}>{g}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <Text style={styles.inputLabel}>Diagnosis *</Text>
              <TextInput
                style={styles.input}
                value={patientForm.diagnosis}
                onChangeText={(text) => setPatientForm({ ...patientForm, diagnosis: text })}
                placeholder="Enter diagnosis"
              />

              <Text style={styles.inputLabel}>Ward *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.wardList}>
                {WARDS.map((ward) => (
                  <TouchableOpacity
                    key={ward}
                    style={[
                      styles.wardChip,
                      patientForm.ward === ward && styles.wardChipActive
                    ]}
                    onPress={() => setPatientForm({ ...patientForm, ward })}
                  >
                    <Text style={[
                      styles.wardChipText,
                      patientForm.ward === ward && styles.wardChipTextActive
                    ]}>{ward}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Bed Number *</Text>
              <TextInput
                style={styles.input}
                value={patientForm.bedNumber}
                onChangeText={(text) => setPatientForm({ ...patientForm, bedNumber: text })}
                placeholder="e.g., CW-101"
              />

              <Text style={styles.inputLabel}>Contact Number</Text>
              <TextInput
                style={styles.input}
                value={patientForm.contactNumber}
                onChangeText={(text) => setPatientForm({ ...patientForm, contactNumber: text })}
                placeholder="+91 XXXXX XXXXX"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Blood Group</Text>
              <TextInput
                style={styles.input}
                value={patientForm.bloodGroup}
                onChangeText={(text) => setPatientForm({ ...patientForm, bloodGroup: text })}
                placeholder="e.g., O+, A-, B+"
              />

              <TouchableOpacity style={styles.primaryButton} onPress={handleAddPatient}>
                <Text style={styles.primaryButtonText}>Admit Patient</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.darkGray,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  viewAll: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '31%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.darkGray,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  statCardWide: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  statCardContent: {
    marginLeft: SPACING.sm,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  alertMessage: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginTop: 2,
  },
  criticalPatientCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  criticalIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.critical,
    marginRight: SPACING.md,
  },
  criticalContent: {
    flex: 1,
  },
  criticalName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  criticalInfo: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginTop: 2,
  },
  homeButton: {
    position: 'absolute',
    right: SPACING.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  addPatientButton: {
    position: 'absolute',
    left: SPACING.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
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
    padding: SPACING.md,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  modalTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  inputLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    fontSize: FONT_SIZE.md,
    color: COLORS.darkGray,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputHalf: {
    width: '48%',
  },
  genderRow: {
    flexDirection: 'row',
  },
  genderChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
  },
  genderChipActive: {
    backgroundColor: COLORS.primary,
  },
  genderChipText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
  },
  genderChipTextActive: {
    color: COLORS.white,
  },
  wardList: {
    marginBottom: SPACING.sm,
  },
  wardChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
  },
  wardChipActive: {
    backgroundColor: COLORS.primary,
  },
  wardChipText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
  },
  wardChipTextActive: {
    color: COLORS.white,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
});
