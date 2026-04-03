import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, Radius, Shadows, ZoneType, getZoneColor, getZoneBgColor, getZoneLabel, getZoneShortLabel } from '../../../src/theme';
import { useStore } from '../../../src/data/store';
import { Patient } from '../../../src/data/patients';

const logo = require('../../../assets/images/yantram-logo.jpg');

function formatWaitTime(arrivalTime: string): string {
  const diff = Date.now() - new Date(arrivalTime).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hrs}h ${remainMins}m`;
}

function PatientCard({ patient, onPress }: { patient: Patient; onPress: () => void }) {
  const zoneColor = getZoneColor(patient.zone);
  const latestVital = patient.vitals[0];

  return (
    <TouchableOpacity
      testID={`patient-card-${patient.id}`}
      style={[styles.card, Shadows.sm, patient.isAlertActive && styles.alertCard]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {/* Left zone indicator */}
      <View style={[styles.zoneStrip, { backgroundColor: zoneColor }]} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.patientName}>{patient.name}</Text>
            <Text style={styles.patientId}>{patient.patientId}</Text>
          </View>
          <View style={styles.cardHeaderRight}>
            {patient.isAlertActive && (
              <View style={styles.alertBadge}>
                <Ionicons name="warning" size={14} color="#fff" />
                <Text style={styles.alertBadgeText}>ALERT</Text>
              </View>
            )}
            <View style={[styles.statusBadge, { backgroundColor: `${zoneColor}20` }]}>
              <Text style={[styles.statusText, { color: zoneColor }]}>{patient.status}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <Text style={styles.metaText}>{patient.age}y / {patient.gender}</Text>
          <View style={styles.dot} />
          <Ionicons name="time-outline" size={14} color={Colors.text.tertiary} />
          <Text style={styles.metaText}>{formatWaitTime(patient.arrivalTime)}</Text>
        </View>

        <Text style={styles.complaint} numberOfLines={1}>{patient.chiefComplaint}</Text>

        {latestVital && (
          <View style={styles.vitalsRow}>
            <View style={styles.vitalChip}>
              <Ionicons name="heart-outline" size={12} color={Colors.primary} />
              <Text style={styles.vitalText}>BP {latestVital.bloodPressure}</Text>
            </View>
            <View style={styles.vitalChip}>
              <Ionicons name="pulse-outline" size={12} color={Colors.primary} />
              <Text style={styles.vitalText}>HR {latestVital.pulse}</Text>
            </View>
            <View style={styles.vitalChip}>
              <Ionicons name="water-outline" size={12} color={parseInt(latestVital.spo2) < 92 ? Colors.error : Colors.primary} />
              <Text style={[styles.vitalText, parseInt(latestVital.spo2) < 92 && { color: Colors.error }]}>SpO₂ {latestVital.spo2}%</Text>
            </View>
          </View>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} style={{ marginRight: Spacing.sm }} />
    </TouchableOpacity>
  );
}

export default function ZonePatientList() {
  const { zone } = useLocalSearchParams<{ zone: string }>();
  const router = useRouter();
  const { getPatientsByZone } = useStore();

  const zoneKey = zone as ZoneType;
  const patients = getPatientsByZone(zoneKey);
  const zoneColor = getZoneColor(zoneKey);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: zoneColor }]}>
        <TouchableOpacity testID="zone-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Image source={logo} style={styles.logo} />
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: zoneColor }]}>{getZoneLabel(zoneKey)}</Text>
          <Text style={styles.headerSub}>{patients.length} patient{patients.length !== 1 ? 's' : ''}</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: zoneColor }]}>
          <Text style={styles.countText}>{patients.length}</Text>
        </View>
      </View>

      {patients.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-circle-outline" size={64} color={Colors.text.tertiary} />
          <Text style={styles.emptyTitle}>No patients in this zone</Text>
          <Text style={styles.emptySub}>All patients have been treated or transferred</Text>
        </View>
      ) : (
        <FlatList
          data={patients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PatientCard
              patient={item}
              onPress={() => router.push(`/emergency/patient/${item.id}` as any)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Bottom Nav */}
      <View style={styles.bottomBar}>
        <TouchableOpacity testID="zone-home-btn" style={styles.bottomBtn} onPress={() => router.push('/' as any)}>
          <Ionicons name="home-outline" size={22} color={Colors.text.secondary} />
          <Text style={styles.bottomLabel}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity testID="zone-dashboard-btn" style={styles.bottomBtn} onPress={() => router.push('/emergency' as any)}>
          <Ionicons name="grid-outline" size={22} color={Colors.primary} />
          <Text style={[styles.bottomLabel, { color: Colors.primary }]}>Dashboard</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 3,
  },
  backBtn: { padding: Spacing.sm, marginRight: Spacing.xs },
  logo: { width: 32, height: 32, borderRadius: 16, marginRight: Spacing.sm },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700' },
  headerSub: { fontSize: FontSize.xs, color: Colors.text.secondary },
  countBadge: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  countText: { color: '#fff', fontWeight: '800', fontSize: FontSize.base },
  listContent: { padding: Spacing.lg, paddingBottom: 80 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    marginBottom: Spacing.md, overflow: 'hidden',
  },
  alertCard: {
    borderWidth: 1.5, borderColor: Colors.error,
  },
  zoneStrip: { width: 5, alignSelf: 'stretch' },
  cardContent: { flex: 1, padding: Spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardHeaderLeft: { flex: 1 },
  cardHeaderRight: { flexDirection: 'row', gap: Spacing.xs, alignItems: 'center' },
  patientName: { fontSize: FontSize.base, fontWeight: '700', color: Colors.text.primary },
  patientId: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: 1 },
  alertBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.error, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
  },
  alertBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  statusText: { fontSize: FontSize.xs, fontWeight: '600' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.xs },
  metaText: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: Colors.text.tertiary },
  complaint: { fontSize: FontSize.sm, color: Colors.text.secondary, marginTop: Spacing.xs },
  vitalsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  vitalChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.background, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  vitalText: { fontSize: 11, color: Colors.text.secondary, fontWeight: '500' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxxl },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text.secondary, marginTop: Spacing.lg },
  emptySub: { fontSize: FontSize.sm, color: Colors.text.tertiary, marginTop: Spacing.xs, textAlign: 'center' },
  bottomBar: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: Spacing.md, backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  bottomBtn: { alignItems: 'center', minWidth: 60 },
  bottomLabel: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 2 },
});
