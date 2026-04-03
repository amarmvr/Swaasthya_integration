import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';

const recoveryOptions = ['Stable', 'Critical', 'Guarded'];
const transferOptions = ['Ward', 'ICU', 'PACU (Recovery Room)', 'HDU'];

export default function PostOperativeHandover() {
  const router = useRouter();
  const { selectedPatient, completePostOp } = useOT();
  const [recoveryStatus, setRecoveryStatus] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [medications, setMedications] = useState('');
  const [monitoring, setMonitoring] = useState('');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState(false);

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="postop-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleComplete = () => {
    if (!recoveryStatus || !transferTo) {
      Alert.alert('Incomplete', 'Please select recovery status and transfer destination.');
      return;
    }
    completePostOp(selectedPatient.id, {
      recoveryStatus,
      transferTo,
      medications: medications.split(',').map(m => m.trim()).filter(Boolean),
      notes,
    });
    setCompleted(true);
  };

  if (completed) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.completedContainer}>
          <View style={styles.completedIconBg}>
            <Ionicons name="checkmark-circle" size={80} color={Colors.status.success} />
          </View>
          <Text style={styles.completedTitle}>Case Completed</Text>
          <Text style={styles.completedSubtitle}>
            Post-operative handover for {selectedPatient.name} has been completed successfully.
          </Text>
          <View style={styles.completedCard}>
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Recovery:</Text>
              <Text style={[styles.completedValue, recoveryStatus === 'Critical' && { color: Colors.status.emergency }]}>
                {recoveryStatus}
              </Text>
            </View>
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Transfer to:</Text>
              <Text style={styles.completedValue}>{transferTo}</Text>
            </View>
          </View>
          <TouchableOpacity
            testID="postop-to-dashboard-btn"
            style={styles.dashboardBtn}
            onPress={() => router.replace('/ot')}
          >
            <Ionicons name="home" size={20} color={Colors.text.inverse} />
            <Text style={styles.dashboardText}>Return to OT Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity testID="postop-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Post-Operative Handover</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Patient Info */}
          <View style={styles.card}>
            <View style={styles.patientRow}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={24} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.patientName}>{selectedPatient.name}</Text>
                <Text style={styles.patientMeta}>{selectedPatient.surgeryType}</Text>
              </View>
            </View>
          </View>

          {/* Recovery Status */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Recovery Status *</Text>
            <View style={styles.optionGroup}>
              {recoveryOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  testID={`recovery-${opt.toLowerCase()}`}
                  style={[
                    styles.optionBtn,
                    recoveryStatus === opt && styles.optionSelected,
                    opt === 'Critical' && recoveryStatus === opt && {
                      backgroundColor: Colors.status.emergencyBg,
                      borderColor: Colors.status.emergency,
                    },
                    opt === 'Stable' && recoveryStatus === opt && {
                      backgroundColor: Colors.status.successBg,
                      borderColor: Colors.status.success,
                    },
                  ]}
                  onPress={() => setRecoveryStatus(opt)}
                >
                  <Ionicons
                    name={opt === 'Stable' ? 'checkmark-circle' : opt === 'Critical' ? 'alert-circle' : 'time'}
                    size={20}
                    color={
                      recoveryStatus === opt
                        ? opt === 'Critical' ? Colors.status.emergency
                        : opt === 'Stable' ? Colors.status.success
                        : Colors.status.warning
                        : Colors.text.tertiary
                    }
                  />
                  <Text style={[
                    styles.optionText,
                    recoveryStatus === opt && {
                      color: opt === 'Critical' ? Colors.status.emergency
                        : opt === 'Stable' ? Colors.status.success
                        : Colors.status.warning,
                      fontWeight: '600',
                    },
                  ]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Transfer Destination */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Transfer Destination *</Text>
            <View style={styles.chipGroup}>
              {transferOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  testID={`transfer-${opt.toLowerCase().replace(/[\s()]/g, '-')}`}
                  style={[styles.chip, transferTo === opt && styles.chipSelected]}
                  onPress={() => setTransferTo(opt)}
                >
                  <Text style={[styles.chipText, transferTo === opt && styles.chipTextSelected]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Post-Op Orders */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Post-Op Orders</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Medications</Text>
              <TextInput
                testID="postop-medications-input"
                style={styles.textArea}
                value={medications}
                onChangeText={setMedications}
                placeholder="Enter medications (comma separated)..."
                placeholderTextColor={Colors.text.tertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Monitoring Instructions</Text>
              <TextInput
                testID="postop-monitoring-input"
                style={styles.textArea}
                value={monitoring}
                onChangeText={setMonitoring}
                placeholder="Monitoring instructions..."
                placeholderTextColor={Colors.text.tertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Surgeon Notes */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Surgeon Remarks</Text>
            <TextInput
              testID="postop-notes-input"
              style={styles.textArea}
              value={notes}
              onChangeText={setNotes}
              placeholder="Surgeon remarks and notes..."
              placeholderTextColor={Colors.text.tertiary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Complete Button */}
          <TouchableOpacity
            testID="postop-complete-btn"
            style={styles.completeBtn}
            onPress={handleComplete}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done" size={20} color={Colors.text.inverse} />
            <Text style={styles.completeText}>Mark Case as Completed</Text>
          </TouchableOpacity>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  patientRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.status.infoBg, alignItems: 'center', justifyContent: 'center',
  },
  patientName: { ...Typography.bodyBold, color: Colors.text.primary },
  patientMeta: { ...Typography.caption, color: Colors.text.secondary },
  fieldLabel: {
    ...Typography.bodyBold, color: Colors.text.primary,
    marginBottom: Spacing.s, fontSize: 14,
  },
  optionGroup: { gap: Spacing.s },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.m,
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.l,
    padding: Spacing.m, minHeight: 52,
  },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.status.infoBg },
  optionText: { ...Typography.body, color: Colors.text.secondary },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  chip: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.m,
    paddingHorizontal: Spacing.m, paddingVertical: Spacing.s, minHeight: 44,
    justifyContent: 'center',
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.status.infoBg },
  chipText: { ...Typography.caption, color: Colors.text.secondary },
  chipTextSelected: { color: Colors.primary, fontWeight: '600' },
  inputGroup: { marginBottom: Spacing.m },
  inputLabel: { ...Typography.small, color: Colors.text.secondary, marginBottom: Spacing.xs },
  textArea: {
    backgroundColor: '#F9F9F9', borderRadius: Radius.m, borderWidth: 1,
    borderColor: Colors.border, padding: Spacing.m,
    ...Typography.body, color: Colors.text.primary, minHeight: 80,
  },
  completeBtn: {
    backgroundColor: Colors.status.success, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
  },
  completeText: { ...Typography.bodyBold, color: Colors.text.inverse },
  completedContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: Spacing.l,
  },
  completedIconBg: { marginBottom: Spacing.l },
  completedTitle: { ...Typography.h1, color: Colors.status.success },
  completedSubtitle: { ...Typography.body, color: Colors.text.secondary, textAlign: 'center', marginTop: Spacing.s, marginBottom: Spacing.l },
  completedCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.l, width: '100%', ...Shadows.card, gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  completedRow: { flexDirection: 'row', justifyContent: 'space-between' },
  completedLabel: { ...Typography.caption, color: Colors.text.secondary },
  completedValue: { ...Typography.bodyBold, color: Colors.text.primary },
  dashboardBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, paddingHorizontal: Spacing.xl,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
  },
  dashboardText: { ...Typography.bodyBold, color: Colors.text.inverse },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...Typography.body, color: Colors.text.secondary, marginBottom: Spacing.m },
  goBackBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s, borderRadius: Radius.m,
  },
  goBackText: { ...Typography.bodyBold, color: Colors.text.inverse },
});
