import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';
import { defaultChecklistItems } from '../../src/data/mockData';
import ChecklistItem from '../../src/components/ChecklistItem';

export default function PreOTSafetyChecklist() {
  const router = useRouter();
  const { selectedPatient, updateChecklist, initializeChecklist, updatePatientStatus } = useOT();

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="checklist-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Initialize checklist if empty
  React.useEffect(() => {
    initializeChecklist(selectedPatient.id);
  }, [selectedPatient.id]);

  const checklistItems = Object.keys(selectedPatient.checklistItems).length > 0
    ? selectedPatient.checklistItems
    : defaultChecklistItems;

  const totalItems = Object.keys(checklistItems).length;
  const completedItems = Object.values(checklistItems).filter(Boolean).length;
  const allCompleted = completedItems === totalItems;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const handleProceed = () => {
    if (!allCompleted) {
      Alert.alert(
        'Incomplete Checklist',
        'All safety checklist items must be completed before scheduling. Complete remaining items to proceed.',
        [{ text: 'OK' }]
      );
      return;
    }
    updatePatientStatus(selectedPatient.id, 'checklist_done');
    router.push('/ot/schedule');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity testID="checklist-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Pre-OT Safety Checklist</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>WHO Surgical Safety Checklist</Text>
          <Text style={styles.progressCount}>{completedItems}/{totalItems}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {Object.entries(checklistItems).map(([item, checked], index) => (
            <ChecklistItem
              key={item}
              testID={`checklist-item-${index}`}
              label={item}
              checked={checked}
              onToggle={() => updateChecklist(selectedPatient.id, item, !checked)}
            />
          ))}
        </View>

        {/* Warning if not complete */}
        {!allCompleted && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color={Colors.status.warning} />
            <Text style={styles.warningText}>
              All items must be completed before surgery can be scheduled.
            </Text>
          </View>
        )}

        {/* Proceed Button */}
        <TouchableOpacity
          testID="checklist-proceed-btn"
          style={[styles.proceedBtn, !allCompleted && styles.proceedDisabled]}
          onPress={handleProceed}
          activeOpacity={0.8}
        >
          <Text style={styles.proceedText}>Proceed to Scheduling</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.text.inverse} />
        </TouchableOpacity>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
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
  progressContainer: {
    paddingHorizontal: Spacing.m, paddingBottom: Spacing.m,
  },
  progressHeader: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs,
  },
  progressLabel: { ...Typography.caption, color: Colors.text.secondary },
  progressCount: { ...Typography.bodyBold, color: Colors.primary, fontSize: 14 },
  progressBar: {
    height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: Colors.status.success, borderRadius: 3,
  },
  list: { flex: 1, paddingHorizontal: Spacing.m },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    overflow: 'hidden', marginBottom: Spacing.m, ...Shadows.card,
  },
  warningBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
    backgroundColor: Colors.status.warningBg, borderRadius: Radius.m,
    padding: Spacing.m, marginBottom: Spacing.m,
  },
  warningText: { ...Typography.caption, color: '#8B6914', flex: 1 },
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
