import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';

const asaOptions = ['ASA I', 'ASA II', 'ASA III', 'ASA IV', 'ASA V'];
const airwayOptions = ['Low Risk', 'Moderate Risk', 'High Risk'];
const anaesthesiaPlans = ['General Anaesthesia', 'Spinal Anaesthesia', 'Epidural', 'Regional Block', 'Local Anaesthesia', 'Conscious Sedation'];

export default function AnaesthesiaClearance() {
  const router = useRouter();
  const { selectedPatient, updatePatientField, updatePatientStatus } = useOT();
  const [asaClass, setAsaClass] = useState(selectedPatient?.asaClass || '');
  const [airwayRisk, setAirwayRisk] = useState(selectedPatient?.airwayRisk || '');
  const [anaesthesiaPlan, setAnaesthesiaPlan] = useState(selectedPatient?.anaesthesiaPlan || '');
  const [decision, setDecision] = useState<'cleared' | 'optimize' | 'not_fit' | ''>('');

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="pac-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleProceed = () => {
    if (!asaClass || !airwayRisk || !anaesthesiaPlan || !decision) {
      Alert.alert('Incomplete', 'Please complete all fields before proceeding.');
      return;
    }
    if (decision === 'not_fit') {
      Alert.alert('Not Fit', 'Patient marked as not fit for surgery. Consult treating doctor.');
      return;
    }
    updatePatientField(selectedPatient.id, 'asaClass', asaClass);
    updatePatientField(selectedPatient.id, 'airwayRisk', airwayRisk);
    updatePatientField(selectedPatient.id, 'anaesthesiaPlan', anaesthesiaPlan);
    updatePatientStatus(selectedPatient.id, 'pac_cleared');
    router.push('/ot/consent');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity testID="pac-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Anaesthesia Clearance</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Patient Summary */}
        <View style={styles.patientSummary}>
          <View style={styles.summaryAvatar}>
            <Ionicons name="person" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.summaryName}>{selectedPatient.name}</Text>
            <Text style={styles.summaryMeta}>
              {selectedPatient.age} yrs / {selectedPatient.gender} • {selectedPatient.surgeryType}
            </Text>
          </View>
        </View>

        {/* ASA Classification */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>ASA Classification</Text>
          <View style={styles.optionGroup}>
            {asaOptions.map((opt) => (
              <TouchableOpacity
                key={opt}
                testID={`asa-${opt.replace(/\s/g, '-')}`}
                style={[styles.optionBtn, asaClass === opt && styles.optionSelected]}
                onPress={() => setAsaClass(opt)}
              >
                <Text style={[styles.optionText, asaClass === opt && styles.optionTextSelected]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Airway Risk */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Airway Risk Evaluation</Text>
          <View style={styles.optionGroup}>
            {airwayOptions.map((opt) => (
              <TouchableOpacity
                key={opt}
                testID={`airway-${opt.replace(/\s/g, '-')}`}
                style={[styles.optionBtn, airwayRisk === opt && styles.optionSelected,
                  opt === 'High Risk' && airwayRisk === opt && { backgroundColor: Colors.status.emergencyBg, borderColor: Colors.status.emergency }
                ]}
                onPress={() => setAirwayRisk(opt)}
              >
                <Text style={[styles.optionText, airwayRisk === opt && styles.optionTextSelected,
                  opt === 'High Risk' && airwayRisk === opt && { color: Colors.status.emergency }
                ]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Anaesthesia Plan */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Anaesthesia Plan</Text>
          <View style={styles.optionGroup}>
            {anaesthesiaPlans.map((opt) => (
              <TouchableOpacity
                key={opt}
                testID={`plan-${opt.replace(/\s/g, '-')}`}
                style={[styles.optionBtn, anaesthesiaPlan === opt && styles.optionSelected]}
                onPress={() => setAnaesthesiaPlan(opt)}
              >
                <Text style={[styles.optionText, anaesthesiaPlan === opt && styles.optionTextSelected]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Fitness Decision */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fitness for Surgery</Text>
          <View style={styles.decisionGroup}>
            <TouchableOpacity
              testID="decision-cleared"
              style={[styles.decisionBtn, decision === 'cleared' && { backgroundColor: Colors.status.successBg, borderColor: Colors.status.success }]}
              onPress={() => setDecision('cleared')}
            >
              <Ionicons name="checkmark-circle" size={24} color={decision === 'cleared' ? Colors.status.success : Colors.text.tertiary} />
              <Text style={[styles.decisionText, decision === 'cleared' && { color: Colors.status.success }]}>Cleared for Surgery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="decision-optimize"
              style={[styles.decisionBtn, decision === 'optimize' && { backgroundColor: Colors.status.warningBg, borderColor: Colors.status.warning }]}
              onPress={() => setDecision('optimize')}
            >
              <Ionicons name="time" size={24} color={decision === 'optimize' ? Colors.status.warning : Colors.text.tertiary} />
              <Text style={[styles.decisionText, decision === 'optimize' && { color: Colors.status.warning }]}>Requires Optimization</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="decision-not-fit"
              style={[styles.decisionBtn, decision === 'not_fit' && { backgroundColor: Colors.status.emergencyBg, borderColor: Colors.status.emergency }]}
              onPress={() => setDecision('not_fit')}
            >
              <Ionicons name="close-circle" size={24} color={decision === 'not_fit' ? Colors.status.emergency : Colors.text.tertiary} />
              <Text style={[styles.decisionText, decision === 'not_fit' && { color: Colors.status.emergency }]}>Not Fit for Surgery</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Proceed */}
        <TouchableOpacity
          testID="pac-proceed-btn"
          style={[styles.proceedBtn, (!decision || decision === 'not_fit') && styles.proceedDisabled]}
          onPress={handleProceed}
          activeOpacity={0.8}
        >
          <Text style={styles.proceedText}>Proceed to Consent Verification</Text>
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
  content: { flex: 1, paddingHorizontal: Spacing.m },
  patientSummary: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.l, padding: Spacing.m,
    marginBottom: Spacing.m, ...Shadows.card, gap: Spacing.m,
  },
  summaryAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.status.infoBg, alignItems: 'center', justifyContent: 'center',
  },
  summaryName: { ...Typography.bodyBold, color: Colors.text.primary },
  summaryMeta: { ...Typography.caption, color: Colors.text.secondary },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  cardTitle: {
    ...Typography.bodyBold, color: Colors.text.primary,
    marginBottom: Spacing.m, paddingBottom: Spacing.s,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  optionGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  optionBtn: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.m,
    paddingHorizontal: Spacing.m, paddingVertical: Spacing.s, minHeight: 44,
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: Colors.primary, backgroundColor: Colors.status.infoBg,
  },
  optionText: { ...Typography.caption, color: Colors.text.secondary },
  optionTextSelected: { color: Colors.primary, fontWeight: '600' },
  decisionGroup: { gap: Spacing.s },
  decisionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.m,
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.l,
    padding: Spacing.m, minHeight: 56,
  },
  decisionText: { ...Typography.body, color: Colors.text.secondary },
  proceedBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
    marginTop: Spacing.s,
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
