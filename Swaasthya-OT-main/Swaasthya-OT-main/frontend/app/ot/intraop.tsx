import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';
import TimelineStep from '../../src/components/TimelineStep';

const intraOpStepLabels: { key: string; label: string }[] = [
  { key: 'shiftedToOT', label: 'Patient shifted to OT' },
  { key: 'anaesthesiaStarted', label: 'Anaesthesia started' },
  { key: 'incisionTime', label: 'Incision time' },
  { key: 'procedureInProgress', label: 'Procedure in progress' },
  { key: 'closure', label: 'Closure' },
  { key: 'completed', label: 'Surgery completed' },
];

export default function IntraOperativeTracking() {
  const router = useRouter();
  const { selectedPatient, updateIntraOpStep, updatePatientStatus } = useOT();
  const [complications, setComplications] = useState('');
  const [instrumentCount, setInstrumentCount] = useState('');
  const [notes, setNotes] = useState('');

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="intraop-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const steps = selectedPatient.intraOpSteps;
  const getActiveStep = () => {
    for (const { key } of intraOpStepLabels) {
      if (!steps[key as keyof typeof steps]) return key;
    }
    return null;
  };
  const activeStep = getActiveStep();
  const allCompleted = Object.values(steps).every(Boolean);

  const handleStepToggle = (key: string) => {
    // Must complete steps sequentially
    const stepIndex = intraOpStepLabels.findIndex(s => s.key === key);
    for (let i = 0; i < stepIndex; i++) {
      const prevKey = intraOpStepLabels[i].key;
      if (!steps[prevKey as keyof typeof steps]) return; // Can't skip steps
    }
    const newValue = !steps[key as keyof typeof steps];
    updateIntraOpStep(selectedPatient.id, key, newValue);
    if (key === 'completed' && newValue) {
      updatePatientStatus(selectedPatient.id, 'completed');
    } else if (!allCompleted) {
      updatePatientStatus(selectedPatient.id, 'in_progress');
    }
  };

  const handlePostOp = () => {
    router.push('/ot/postop');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity testID="intraop-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Intra-Operative Tracking</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Patient Header */}
          <View style={styles.patientCard}>
            <View style={styles.patientRow}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={24} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.patientName}>{selectedPatient.name}</Text>
                <Text style={styles.patientMeta}>{selectedPatient.surgeryType}</Text>
              </View>
              <View style={[styles.liveIndicator, allCompleted && { backgroundColor: Colors.status.successBg }]}>
                <View style={[styles.liveDot, allCompleted && { backgroundColor: Colors.status.success }]} />
                <Text style={[styles.liveText, allCompleted && { color: Colors.status.success }]}>
                  {allCompleted ? 'Completed' : 'Live'}
                </Text>
              </View>
            </View>
          </View>

          {/* Timeline */}
          <View style={styles.timelineCard}>
            <Text style={styles.cardTitle}>Surgical Progress</Text>
            {intraOpStepLabels.map((step, index) => {
              const isCompleted = steps[step.key as keyof typeof steps];
              const isActive = step.key === activeStep;
              return (
                <TouchableOpacity
                  key={step.key}
                  testID={`intraop-step-${step.key}`}
                  onPress={() => handleStepToggle(step.key)}
                  activeOpacity={0.7}
                >
                  <TimelineStep
                    label={step.label}
                    completed={isCompleted}
                    active={isActive}
                    isLast={index === intraOpStepLabels.length - 1}
                    time={isCompleted ? new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : undefined}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Notes Section */}
          <View style={styles.notesCard}>
            <Text style={styles.cardTitle}>Operative Notes</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Complications</Text>
              <TextInput
                testID="intraop-complications-input"
                style={styles.textArea}
                value={complications}
                onChangeText={setComplications}
                placeholder="Record any complications..."
                placeholderTextColor={Colors.text.tertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Instrument Count</Text>
              <TextInput
                testID="intraop-instrument-input"
                style={styles.input}
                value={instrumentCount}
                onChangeText={setInstrumentCount}
                placeholder="Verified / Count mismatch"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Additional Notes</Text>
              <TextInput
                testID="intraop-notes-input"
                style={styles.textArea}
                value={notes}
                onChangeText={setNotes}
                placeholder="Additional surgical notes..."
                placeholderTextColor={Colors.text.tertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {allCompleted && (
            <TouchableOpacity
              testID="intraop-postop-btn"
              style={styles.postOpBtn}
              onPress={handlePostOp}
              activeOpacity={0.8}
            >
              <Text style={styles.postOpText}>Proceed to Post-Op Handover</Text>
              <Ionicons name="arrow-forward" size={20} color={Colors.text.inverse} />
            </TouchableOpacity>
          )}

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
  patientCard: {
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
  liveIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    backgroundColor: Colors.status.emergencyBg, paddingHorizontal: Spacing.s + 2,
    paddingVertical: Spacing.xs, borderRadius: Radius.round,
  },
  liveDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.status.emergency,
  },
  liveText: { ...Typography.small, color: Colors.status.emergency, fontWeight: '600' },
  timelineCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  cardTitle: {
    ...Typography.bodyBold, color: Colors.text.primary,
    marginBottom: Spacing.m, paddingBottom: Spacing.s,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  notesCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  inputGroup: { marginBottom: Spacing.m },
  inputLabel: { ...Typography.small, color: Colors.text.secondary, marginBottom: Spacing.xs },
  input: {
    backgroundColor: '#F9F9F9', borderRadius: Radius.m, borderWidth: 1,
    borderColor: Colors.border, paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s + 2, ...Typography.body, color: Colors.text.primary,
    minHeight: 48,
  },
  textArea: {
    backgroundColor: '#F9F9F9', borderRadius: Radius.m, borderWidth: 1,
    borderColor: Colors.border, padding: Spacing.m,
    ...Typography.body, color: Colors.text.primary, minHeight: 80,
  },
  postOpBtn: {
    backgroundColor: Colors.status.success, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
  },
  postOpText: { ...Typography.bodyBold, color: Colors.text.inverse },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...Typography.body, color: Colors.text.secondary, marginBottom: Spacing.m },
  goBackBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s, borderRadius: Radius.m,
  },
  goBackText: { ...Typography.bodyBold, color: Colors.text.inverse },
});
