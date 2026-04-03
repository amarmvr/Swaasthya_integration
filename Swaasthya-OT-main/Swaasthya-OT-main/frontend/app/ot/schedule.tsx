import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';

const otRooms = ['OT-1', 'OT-2', 'OT-3', 'OT-4', 'OT-5'];
const timeSlots = ['08:00 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'];
const durations = ['30 min', '1 hour', '1.5 hours', '2 hours', '2.5 hours', '3 hours', '4 hours', '5+ hours'];

export default function SurgeryScheduling() {
  const router = useRouter();
  const { selectedPatient, updatePatientStatus } = useOT();
  const [room, setRoom] = useState(selectedPatient?.room || '');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [surgeon, setSurgeon] = useState(selectedPatient?.treatingDoctor || '');
  const [anaesthetist, setAnaesthetist] = useState('');
  const [nursingStaff, setNursingStaff] = useState('');
  const [bloodReq, setBloodReq] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  if (!selectedPatient) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No patient selected</Text>
          <TouchableOpacity testID="schedule-go-back" onPress={() => router.back()} style={styles.goBackBtn}>
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleConfirm = () => {
    if (!room || !time || !duration) {
      Alert.alert('Incomplete', 'Please select OT room, time, and duration.');
      return;
    }
    updatePatientStatus(selectedPatient.id, 'scheduled');
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.confirmedContainer}>
          <View style={styles.confirmedIcon}>
            <Ionicons name="checkmark-circle" size={80} color={Colors.status.success} />
          </View>
          <Text style={styles.confirmedTitle}>Schedule Confirmed!</Text>
          <Text style={styles.confirmedSubtitle}>
            {selectedPatient.name}'s surgery has been scheduled
          </Text>
          <View style={styles.confirmedDetails}>
            <View style={styles.confirmedRow}>
              <Ionicons name="location" size={16} color={Colors.text.secondary} />
              <Text style={styles.confirmedText}>{room}</Text>
            </View>
            <View style={styles.confirmedRow}>
              <Ionicons name="time" size={16} color={Colors.text.secondary} />
              <Text style={styles.confirmedText}>{time} ({duration})</Text>
            </View>
            <View style={styles.confirmedRow}>
              <Ionicons name="person" size={16} color={Colors.text.secondary} />
              <Text style={styles.confirmedText}>{surgeon}</Text>
            </View>
          </View>
          <TouchableOpacity
            testID="schedule-to-intraop-btn"
            style={styles.proceedBtn}
            onPress={() => router.push('/ot/intraop')}
          >
            <Text style={styles.proceedText}>Go to Intra-Op Tracking</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.text.inverse} />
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
          <TouchableOpacity testID="schedule-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Surgery Scheduling</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Patient Info */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Patient</Text>
            <Text style={styles.cardValue}>{selectedPatient.name}</Text>
            <Text style={styles.cardMeta}>{selectedPatient.surgeryType} • {selectedPatient.uhid}</Text>
          </View>

          {/* OT Room */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>OT Room *</Text>
            <View style={styles.chipGroup}>
              {otRooms.map((r) => (
                <TouchableOpacity
                  key={r}
                  testID={`room-${r}`}
                  style={[styles.chip, room === r && styles.chipSelected]}
                  onPress={() => setRoom(r)}
                >
                  <Text style={[styles.chipText, room === r && styles.chipTextSelected]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Time */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Surgery Time *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipGroup}>
                {timeSlots.map((t) => (
                  <TouchableOpacity
                    key={t}
                    testID={`time-${t.replace(/[\s:]/g, '-')}`}
                    style={[styles.chip, time === t && styles.chipSelected]}
                    onPress={() => setTime(t)}
                  >
                    <Text style={[styles.chipText, time === t && styles.chipTextSelected]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Duration */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Estimated Duration *</Text>
            <View style={styles.chipGroup}>
              {durations.map((d) => (
                <TouchableOpacity
                  key={d}
                  testID={`duration-${d.replace(/[\s+.]/g, '-')}`}
                  style={[styles.chip, duration === d && styles.chipSelected]}
                  onPress={() => setDuration(d)}
                >
                  <Text style={[styles.chipText, duration === d && styles.chipTextSelected]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Team */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Surgical Team</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Surgeon</Text>
              <TextInput
                testID="schedule-surgeon-input"
                style={styles.input}
                value={surgeon}
                onChangeText={setSurgeon}
                placeholder="Surgeon name"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Anaesthetist</Text>
              <TextInput
                testID="schedule-anaesthetist-input"
                style={styles.input}
                value={anaesthetist}
                onChangeText={setAnaesthetist}
                placeholder="Anaesthetist name"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nursing Staff</Text>
              <TextInput
                testID="schedule-nursing-input"
                style={styles.input}
                value={nursingStaff}
                onChangeText={setNursingStaff}
                placeholder="Nursing staff"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
          </View>

          {/* Blood Requirement */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Blood Requirement</Text>
            <TextInput
              testID="schedule-blood-input"
              style={styles.input}
              value={bloodReq}
              onChangeText={setBloodReq}
              placeholder="e.g., 2 units PRBC"
              placeholderTextColor={Colors.text.tertiary}
            />
          </View>

          {/* Confirm */}
          <TouchableOpacity
            testID="schedule-confirm-btn"
            style={styles.confirmBtn}
            onPress={handleConfirm}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle" size={20} color={Colors.text.inverse} />
            <Text style={styles.confirmText}>Confirm Schedule</Text>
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
  cardLabel: { ...Typography.small, color: Colors.text.secondary },
  cardValue: { ...Typography.h3, color: Colors.text.primary },
  cardMeta: { ...Typography.caption, color: Colors.primary, marginTop: 2 },
  fieldLabel: {
    ...Typography.bodyBold, color: Colors.text.primary, marginBottom: Spacing.s,
    fontSize: 14,
  },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  chip: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.m,
    paddingHorizontal: Spacing.m, paddingVertical: Spacing.s, minHeight: 44,
    justifyContent: 'center',
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.status.infoBg },
  chipText: { ...Typography.caption, color: Colors.text.secondary },
  chipTextSelected: { color: Colors.primary, fontWeight: '600' },
  inputGroup: { marginBottom: Spacing.s },
  inputLabel: { ...Typography.small, color: Colors.text.secondary, marginBottom: Spacing.xs },
  input: {
    backgroundColor: '#F9F9F9', borderRadius: Radius.m, borderWidth: 1,
    borderColor: Colors.border, paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s + 2, ...Typography.body, color: Colors.text.primary,
    minHeight: 48,
  },
  confirmBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: Spacing.s,
  },
  confirmText: { ...Typography.bodyBold, color: Colors.text.inverse },
  confirmedContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: Spacing.l,
  },
  confirmedIcon: { marginBottom: Spacing.l },
  confirmedTitle: { ...Typography.h1, color: Colors.text.primary, marginBottom: Spacing.s },
  confirmedSubtitle: { ...Typography.body, color: Colors.text.secondary, textAlign: 'center', marginBottom: Spacing.l },
  confirmedDetails: {
    backgroundColor: Colors.surface, borderRadius: Radius.l,
    padding: Spacing.l, width: '100%', ...Shadows.card, gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  confirmedRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  confirmedText: { ...Typography.body, color: Colors.text.primary },
  proceedBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.l,
    paddingVertical: Spacing.m, paddingHorizontal: Spacing.xl,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.s,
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
