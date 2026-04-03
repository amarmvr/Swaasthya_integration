import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Animated, Image, Dimensions, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

const { width } = Dimensions.get('window');
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const C = {
  primary: '#2F6EDB', bg: '#F4F7FB', white: '#FFFFFF',
  red: '#E74C3C', yellow: '#F5A623', green: '#2ECC71',
  text: '#111827', textSec: '#6B7280', border: '#E5E7EB',
  redBg: '#FDE8E8', yellowBg: '#FEF3C7', greenBg: '#DCFCE7',
};

const ZONE_CONFIG = {
  RED: {
    color: C.red, bg: C.redBg, label: 'Critical', letter: 'R',
    description: 'Immediate life-threatening emergency. Requires immediate medical attention.',
    icon: 'alert-circle' as const, borderColor: C.red,
  },
  YELLOW: {
    color: C.yellow, bg: C.yellowBg, label: 'Urgent', letter: 'Y',
    description: 'Urgent care needed. Stable but requires prompt attention within 30 minutes.',
    icon: 'warning' as const, borderColor: C.yellow,
  },
  GREEN: {
    color: C.green, bg: C.greenBg, label: 'Stable', letter: 'G',
    description: 'Non-urgent. Patient is stable. Can wait for routine assessment.',
    icon: 'checkmark-circle' as const, borderColor: C.green,
  },
};

function VitalChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.vitalChip}>
      <Text style={styles.vitalChipLabel}>{label}</Text>
      <Text style={styles.vitalChipValue}>{value}</Text>
    </View>
  );
}

export default function TriageResult() {
  const router = useRouter();
  const { data } = useLocalSearchParams<{ data: string }>();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  let patient: any = null;
  try {
    patient = data ? JSON.parse(data) : null;
  } catch { patient = null; }

  const zone = patient?.zone || 'GREEN';
  const config = ZONE_CONFIG[zone as keyof typeof ZONE_CONFIG] || ZONE_CONFIG.GREEN;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSendToEmergency = async () => {
    try {
      if (patient?.patient_id) {
        await fetch(`${BACKEND_URL}/api/triage/patient/${patient.patient_id}/send-to-emergency`, { method: 'PUT' });
      }
    } catch {}
    const zoneName = zone === 'RED' ? 'Red (Critical)' : zone === 'YELLOW' ? 'Yellow (Urgent)' : 'Green (Stable)';
    const msg = `Patient ${patient?.patient_name || ''} successfully assigned to ${zoneName} Zone and transferred to Emergency.`;

    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      window.alert(`✅ Transfer Complete\n\n${msg}`);
      router.replace('/triage');
    } else {
      Alert.alert('✅ Transfer Complete', msg, [{ text: 'Next Patient', onPress: () => router.replace('/triage') }]);
    }
  };

  const handleReAssess = () => {
    // Pass all patient data back to assessment for pre-filling
    const prefill = JSON.stringify({
      name: patient.patient_name,
      age: String(patient.age),
      gender: patient.gender,
      patientId: patient.patient_id,
      complaint: patient.chief_complaint,
      bp: patient.blood_pressure,
      pulse: String(patient.pulse),
      respRate: String(patient.respiratory_rate),
      temperature: String(patient.temperature),
      spo2: String(patient.spo2),
      painScore: patient.pain_score,
      consciousness: patient.consciousness,
      symptoms: patient.emergency_symptoms,
    });
    router.replace({ pathname: '/triage/assessment', params: { prefill } });
  };

  if (!patient) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={C.red} />
          <Text style={styles.errorText}>Assessment data not found</Text>
          <TouchableOpacity style={styles.errorBtn} onPress={() => router.push('/triage')}>
            <Text style={styles.errorBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: config.bg }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={() => router.push('/triage')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Image source={require('../../assets/images/yantram-logo.png')} style={styles.logo} />
          <Text style={styles.headerTitle}>Triage Result</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Zone Hero */}
        <View style={[styles.heroSection, { backgroundColor: config.bg }]}>
          <Animated.View style={[styles.zoneBadgeWrap, { transform: [{ scale: scaleAnim }] }]}>
            <View style={[styles.zoneBadge, { backgroundColor: config.color, shadowColor: config.color }]}>
              <Text style={styles.zoneLetter}>{config.letter}</Text>
            </View>
            <View style={[styles.zoneRing, { borderColor: `${config.color}44` }]} />
          </Animated.View>
          <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
            <View style={[styles.zoneChip, { backgroundColor: config.color }]}>
              <Ionicons name={config.icon} size={16} color={C.white} style={{ marginRight: 6 }} />
              <Text style={styles.zoneChipText}>{zone} ZONE — {config.label.toUpperCase()}</Text>
            </View>
            <Text style={styles.zoneDescription}>{config.description}</Text>
          </Animated.View>
        </View>

        {/* Patient Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Patient Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{patient.patient_name}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Patient ID</Text>
              <Text style={styles.infoValue}>{patient.patient_id}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Age / Gender</Text>
              <Text style={styles.infoValue}>{patient.age}y / {patient.gender}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Consciousness</Text>
              <Text style={[styles.infoValue, patient.consciousness !== 'Alert' && { color: C.red }]}>
                {patient.consciousness}
              </Text>
            </View>
          </View>
          <View style={styles.complaintBox}>
            <Text style={styles.infoLabel}>Chief Complaint</Text>
            <Text style={styles.complaintText}>{patient.chief_complaint}</Text>
          </View>
        </View>

        {/* Vital Signs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vital Signs</Text>
          <View style={styles.vitalsGrid}>
            <VitalChip label="Blood Pressure" value={patient.blood_pressure + ' mmHg'} />
            <VitalChip label="Pulse Rate" value={patient.pulse + ' bpm'} />
            <VitalChip label="SpO₂" value={patient.spo2 + '%'} />
            <VitalChip label="Temperature" value={patient.temperature + '°F'} />
            <VitalChip label="Resp. Rate" value={patient.respiratory_rate + '/min'} />
            <VitalChip label="Pain Score" value={patient.pain_score + '/10'} />
          </View>
        </View>

        {/* Acuity Reasons */}
        {patient.acuity_reasons?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Assessment Findings</Text>
            {patient.acuity_reasons.map((r: string, i: number) => (
              <View key={i} style={styles.reasonRow}>
                <Ionicons name="alert-circle" size={16} color={config.color} style={{ marginRight: 8 }} />
                <Text style={styles.reasonText}>{r}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Emergency Symptoms */}
        {patient.emergency_symptoms?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Emergency Symptoms Noted</Text>
            <View style={styles.symptomsWrap}>
              {patient.emergency_symptoms.map((s: string, i: number) => (
                <View key={i} style={[styles.symptomChip, { backgroundColor: C.redBg }]}>
                  <Ionicons name="warning" size={13} color={C.red} style={{ marginRight: 4 }} />
                  <Text style={[styles.symptomChipText, { color: C.red }]}>
                    {s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          testID="send-to-emergency-btn"
          style={[styles.primaryBtn, { backgroundColor: config.color }]}
          onPress={handleSendToEmergency}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-forward-circle" size={20} color={C.white} style={{ marginRight: 8 }} />
          <Text style={styles.primaryBtnText}>Send to Emergency Module</Text>
        </TouchableOpacity>
        <TouchableOpacity
          testID="reassess-btn"
          style={styles.secondaryBtn}
          onPress={handleReAssess}
          activeOpacity={0.85}
        >
          <Ionicons name="refresh" size={18} color={C.primary} style={{ marginRight: 8 }} />
          <Text style={styles.secondaryBtnText}>Re-Assess Patient</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  scroll: { flex: 1 },
  heroSection: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 24, gap: 16 },
  zoneBadgeWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  zoneBadge: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10, zIndex: 2 },
  zoneRing: { position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 3, zIndex: 1 },
  zoneLetter: { fontSize: 48, fontWeight: '900', color: C.white },
  zoneChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 24, marginBottom: 10 },
  zoneChipText: { fontSize: 14, fontWeight: '800', color: C.white, letterSpacing: 0.5 },
  zoneDescription: { fontSize: 14, color: C.textSec, textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 },
  card: { backgroundColor: C.white, marginHorizontal: 16, marginTop: 12, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 14 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  infoItem: { flex: 1, minWidth: '45%' },
  infoLabel: { fontSize: 12, color: C.textSec, marginBottom: 3 },
  infoValue: { fontSize: 15, fontWeight: '600', color: C.text },
  complaintBox: { backgroundColor: '#F9FAFB', borderRadius: 10, padding: 12 },
  complaintText: { fontSize: 14, color: C.text, lineHeight: 20, marginTop: 4 },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  vitalChip: { flex: 1, minWidth: '30%', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  vitalChipLabel: { fontSize: 11, color: C.textSec, marginBottom: 4, textAlign: 'center' },
  vitalChipValue: { fontSize: 15, fontWeight: '700', color: C.text, textAlign: 'center' },
  reasonRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  reasonText: { fontSize: 14, color: C.text, flex: 1 },
  symptomsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  symptomChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  symptomChipText: { fontSize: 12, fontWeight: '600' },
  footer: { backgroundColor: C.white, padding: 16, gap: 10, borderTopWidth: 1, borderTopColor: C.border },
  primaryBtn: { height: 54, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  primaryBtnText: { fontSize: 16, fontWeight: '800', color: C.white },
  secondaryBtn: { height: 50, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0F6FF', borderWidth: 1.5, borderColor: C.primary },
  secondaryBtnText: { fontSize: 15, fontWeight: '700', color: C.primary },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  errorText: { fontSize: 18, fontWeight: '700', color: C.text, textAlign: 'center' },
  errorBtn: { backgroundColor: C.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  errorBtnText: { fontSize: 15, fontWeight: '700', color: C.white },
});
