import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';

export default function ConsentVerification() {
  const router = useRouter();
  const { selectedPatient, updatePatientField, updatePatientStatus } = useOT();
  const [consentStatus, setConsentStatus] = useState(selectedPatient?.consentStatus || 'pending');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="consent-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleCameraCapture = () => {
    if (Platform.OS === 'web') {
      // Simulate capture on web
      setCapturedImage('captured');
      setConsentStatus('uploaded');
      Alert.alert('Success', 'Consent form captured successfully (simulated on web).');
    } else {
      // On native, we would use expo-camera - simulating for now
      setCapturedImage('captured');
      setConsentStatus('uploaded');
      Alert.alert('Success', 'Consent form captured successfully.');
    }
  };

  const handleVerify = () => {
    if (consentStatus === 'pending') {
      Alert.alert('Required', 'Please capture or upload consent form first.');
      return;
    }
    setConsentStatus('verified');
    updatePatientField(selectedPatient.id, 'consentStatus', 'verified');
    updatePatientStatus(selectedPatient.id, 'consent_verified');
  };

  const handleProceed = () => {
    if (consentStatus !== 'verified') {
      Alert.alert('Required', 'Consent must be verified before proceeding.');
      return;
    }
    router.push('/ot/checklist');
  };

  const statusConfig = {
    pending: { label: 'Pending', color: Colors.status.warning, bg: Colors.status.warningBg, icon: 'time' },
    uploaded: { label: 'Uploaded', color: Colors.primary, bg: Colors.status.infoBg, icon: 'cloud-upload' },
    verified: { label: 'Verified', color: Colors.status.success, bg: Colors.status.successBg, icon: 'checkmark-circle' },
  };

  const currentStatus = statusConfig[consentStatus as keyof typeof statusConfig];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity testID="consent-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Consent Verification</Text>
      </View>

      <View style={styles.content}>
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: currentStatus.bg }]}>
          <Ionicons name={currentStatus.icon as any} size={20} color={currentStatus.color} />
          <Text style={[styles.statusText, { color: currentStatus.color }]}>
            Status: {currentStatus.label}
          </Text>
        </View>

        {/* Patient Info */}
        <View style={styles.card}>
          <Text style={styles.patientName}>{selectedPatient.name}</Text>
          <Text style={styles.patientMeta}>
            {selectedPatient.surgeryType} • {selectedPatient.uhid}
          </Text>
        </View>

        {/* Upload Area */}
        <View style={styles.uploadCard}>
          <Text style={styles.uploadTitle}>Upload Consent Form</Text>

          {!capturedImage ? (
            <TouchableOpacity
              testID="consent-camera-btn"
              style={styles.uploadArea}
              onPress={handleCameraCapture}
              activeOpacity={0.7}
            >
              <Ionicons name="camera" size={48} color={Colors.primary} />
              <Text style={styles.uploadText}>Tap to capture consent form</Text>
              <Text style={styles.uploadSubtext}>Using device camera</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.capturedArea}>
              <Ionicons name="document-text" size={48} color={Colors.status.success} />
              <Text style={styles.capturedText}>Consent form captured</Text>
              <TouchableOpacity
                testID="consent-retake-btn"
                style={styles.retakeBtn}
                onPress={() => { setCapturedImage(null); setConsentStatus('pending'); }}
              >
                <Text style={styles.retakeText}>Retake</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {consentStatus === 'uploaded' && (
            <TouchableOpacity
              testID="consent-verify-btn"
              style={styles.verifyBtn}
              onPress={handleVerify}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-circle" size={20} color={Colors.text.inverse} />
              <Text style={styles.verifyText}>Verify Consent</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            testID="consent-proceed-btn"
            style={[styles.proceedBtn, consentStatus !== 'verified' && styles.proceedDisabled]}
            onPress={handleProceed}
            activeOpacity={0.8}
          >
            <Text style={styles.proceedText}>Proceed to Safety Checklist</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.text.inverse} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.m, paddingVertical: Spacing.s, gap: Spacing.s,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...Typography.h3, color: Colors.text.primary, flex: 1 },
  content: { flex: 1, paddingHorizontal: Spacing.m },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
    alignSelf: 'flex-start', paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s, borderRadius: Radius.round, marginBottom: Spacing.m,
  },
  statusText: { ...Typography.bodyBold, fontSize: 14 },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  patientName: { ...Typography.bodyBold, color: Colors.text.primary },
  patientMeta: { ...Typography.caption, color: Colors.text.secondary, marginTop: 2 },
  uploadCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  uploadTitle: { ...Typography.bodyBold, color: Colors.text.primary, marginBottom: Spacing.m },
  uploadArea: {
    borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
    borderRadius: Radius.l, padding: Spacing.xl, alignItems: 'center',
    justifyContent: 'center', minHeight: 180,
  },
  uploadText: { ...Typography.body, color: Colors.primary, marginTop: Spacing.s },
  uploadSubtext: { ...Typography.small, color: Colors.text.tertiary, marginTop: Spacing.xs },
  capturedArea: {
    backgroundColor: Colors.status.successBg, borderRadius: Radius.l,
    padding: Spacing.xl, alignItems: 'center', minHeight: 180,
    justifyContent: 'center',
  },
  capturedText: { ...Typography.body, color: Colors.status.success, marginTop: Spacing.s, fontWeight: '600' },
  retakeBtn: {
    marginTop: Spacing.m, paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s, borderRadius: Radius.m,
    borderWidth: 1, borderColor: Colors.text.secondary,
  },
  retakeText: { ...Typography.caption, color: Colors.text.secondary },
  actions: { gap: Spacing.m },
  verifyBtn: {
    backgroundColor: Colors.status.success, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
  },
  verifyText: { ...Typography.bodyBold, color: Colors.text.inverse },
  proceedBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
  },
  proceedDisabled: { opacity: 0.5 },
  proceedText: { ...Typography.bodyBold, color: Colors.text.inverse },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...Typography.body, color: Colors.text.secondary, marginBottom: Spacing.m },
  goBackBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s, borderRadius: Radius.m,
  },
  goBackText: { ...Typography.bodyBold, color: Colors.text.inverse },
});
