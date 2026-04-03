import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: string }) {
  return (
    <View style={styles.infoRow}>
      {icon && <Ionicons name={icon as any} size={16} color={Colors.text.secondary} style={{ marginRight: 8 }} />}
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon as any} size={20} color={Colors.primary} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function PreOperativeAssessment() {
  const router = useRouter();
  const { selectedPatient, updatePatientStatus } = useOT();

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="preop-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const p = selectedPatient;

  const handleProceed = () => {
    updatePatientStatus(p.id, 'preop');
    router.push('/ot/pac');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity testID="preop-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Pre-Operative Assessment</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Patient Info */}
        <SectionCard title="Patient Information" icon="person">
          <InfoRow label="Name" value={p.name} />
          <InfoRow label="Age / Gender" value={`${p.age} yrs / ${p.gender}`} />
          <InfoRow label="UHID" value={p.uhid} />
          <InfoRow label="Ward" value={p.ward} />
          <InfoRow label="Treating Doctor" value={p.treatingDoctor} />
          <InfoRow label="Blood Group" value={p.bloodGroup} />
        </SectionCard>

        {/* Medical History */}
        <SectionCard title="Medical History" icon="document-text">
          <View style={styles.tagRow}>
            <Text style={styles.subLabel}>Comorbidities:</Text>
            {p.comorbidities.length > 0 ? (
              <View style={styles.tags}>
                {p.comorbidities.map((c, i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{c}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noneText}>None reported</Text>
            )}
          </View>
          <View style={styles.tagRow}>
            <Text style={styles.subLabel}>Allergies:</Text>
            {p.allergies.length > 0 ? (
              <View style={styles.tags}>
                {p.allergies.map((a, i) => (
                  <View key={i} style={[styles.tag, styles.allergyTag]}>
                    <Ionicons name="warning" size={12} color={Colors.status.emergency} />
                    <Text style={styles.allergyText}>{a}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noneText}>No known allergies</Text>
            )}
          </View>
          <View style={styles.tagRow}>
            <Text style={styles.subLabel}>Current Medications:</Text>
            {p.medications.length > 0 ? (
              <View style={styles.tags}>
                {p.medications.map((m, i) => (
                  <View key={i} style={[styles.tag, styles.medTag]}>
                    <Text style={styles.medText}>{m}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noneText}>None</Text>
            )}
          </View>
        </SectionCard>

        {/* Diagnosis & Surgery */}
        <SectionCard title="Diagnosis & Surgery" icon="medkit">
          <InfoRow label="Diagnosis" value={p.diagnosis} />
          <InfoRow label="Surgery Type" value={p.surgeryType} />
          {p.isEmergency && (
            <View style={styles.emergencyBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.status.emergency} />
              <Text style={styles.emergencyBannerText}>Emergency Case</Text>
            </View>
          )}
        </SectionCard>

        {/* Vitals */}
        <SectionCard title="Vitals" icon="heart">
          <View style={styles.vitalsGrid}>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>BP</Text>
              <Text style={styles.vitalValue}>{p.vitals.bp}</Text>
              <Text style={styles.vitalUnit}>mmHg</Text>
            </View>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Pulse</Text>
              <Text style={styles.vitalValue}>{p.vitals.pulse}</Text>
              <Text style={styles.vitalUnit}>bpm</Text>
            </View>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Temp</Text>
              <Text style={styles.vitalValue}>{p.vitals.temperature}°</Text>
              <Text style={styles.vitalUnit}>Celsius</Text>
            </View>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>SpO₂</Text>
              <Text style={[styles.vitalValue, p.vitals.spo2 < 95 && { color: Colors.status.emergency }]}>
                {p.vitals.spo2}%
              </Text>
              <Text style={styles.vitalUnit}>Oxygen</Text>
            </View>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Resp</Text>
              <Text style={styles.vitalValue}>{p.vitals.respiratory}</Text>
              <Text style={styles.vitalUnit}>/min</Text>
            </View>
          </View>
        </SectionCard>

        {/* Lab Reports */}
        <SectionCard title="Laboratory Reports" icon="flask">
          {p.labReports.map((report, i) => (
            <View key={i} style={styles.reportRow}>
              <View style={styles.reportIcon}>
                <Ionicons
                  name={report.type === 'PDF' ? 'document' : 'image'}
                  size={18}
                  color={report.type === 'PDF' ? Colors.status.emergency : Colors.primary}
                />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportName}>{report.name}</Text>
                <Text style={styles.reportDate}>{report.date}</Text>
              </View>
              <TouchableOpacity testID={`report-view-${i}`}>
                <Ionicons name="eye" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </SectionCard>

        {/* Fasting Status */}
        <SectionCard title="Fasting Status (NPO)" icon="restaurant">
          <InfoRow
            label="Last Oral Intake"
            value={p.lastOralIntake || 'Not recorded'}
          />
        </SectionCard>

        {/* Proceed Button */}
        <TouchableOpacity
          testID="preop-proceed-btn"
          style={styles.proceedBtn}
          onPress={handleProceed}
          activeOpacity={0.8}
        >
          <Text style={styles.proceedText}>Proceed to Anaesthesia Clearance</Text>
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
  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.m, marginBottom: Spacing.m, ...Shadows.card,
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
    marginBottom: Spacing.m, paddingBottom: Spacing.s,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  sectionTitle: { ...Typography.bodyBold, color: Colors.primary },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.xs + 2, gap: 4,
  },
  infoLabel: { ...Typography.caption, color: Colors.text.secondary, width: 120 },
  infoValue: { ...Typography.caption, color: Colors.text.primary, fontWeight: '600', flex: 1 },
  tagRow: { marginBottom: Spacing.s },
  subLabel: { ...Typography.caption, color: Colors.text.secondary, marginBottom: Spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  tag: {
    backgroundColor: Colors.status.infoBg, borderRadius: Radius.round,
    paddingHorizontal: Spacing.s + 2, paddingVertical: Spacing.xs,
  },
  tagText: { ...Typography.small, color: Colors.primary },
  allergyTag: {
    backgroundColor: Colors.status.emergencyBg, flexDirection: 'row',
    alignItems: 'center', gap: 4,
  },
  allergyText: { ...Typography.small, color: Colors.status.emergency },
  medTag: { backgroundColor: Colors.status.warningBg },
  medText: { ...Typography.small, color: '#8B6914' },
  noneText: { ...Typography.caption, color: Colors.text.tertiary, fontStyle: 'italic' },
  emergencyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
    backgroundColor: Colors.status.emergencyBg, borderRadius: Radius.m,
    padding: Spacing.s, marginTop: Spacing.s,
  },
  emergencyBannerText: { ...Typography.caption, color: Colors.status.emergency, fontWeight: '700' },
  vitalsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s,
  },
  vitalItem: {
    backgroundColor: Colors.background, borderRadius: Radius.m,
    padding: Spacing.s + 2, alignItems: 'center', minWidth: 80, flex: 1,
  },
  vitalLabel: { ...Typography.small, color: Colors.text.secondary },
  vitalValue: { ...Typography.h3, color: Colors.text.primary, marginVertical: 2 },
  vitalUnit: { ...Typography.small, color: Colors.text.tertiary },
  reportRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.s,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  reportIcon: {
    width: 36, height: 36, borderRadius: Radius.m,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
  },
  reportInfo: { flex: 1, marginLeft: Spacing.s },
  reportName: { ...Typography.caption, color: Colors.text.primary, fontWeight: '500' },
  reportDate: { ...Typography.small, color: Colors.text.tertiary },
  proceedBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
    marginTop: Spacing.s,
  },
  proceedText: { ...Typography.bodyBold, color: Colors.text.inverse },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...Typography.body, color: Colors.text.secondary, marginBottom: Spacing.m },
  goBackBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s, borderRadius: Radius.m,
  },
  goBackText: { ...Typography.bodyBold, color: Colors.text.inverse },
});
