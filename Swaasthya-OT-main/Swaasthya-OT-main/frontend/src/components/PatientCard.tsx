import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../theme/colors';

interface PatientCardProps {
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  surgeryType: string;
  time: string;
  date: string;
  isEmergency: boolean;
  status: string;
  room?: string;
  onPress: () => void;
  testID?: string;
}

const statusLabels: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: Colors.status.warning, bg: Colors.status.warningBg },
  preop: { label: 'Pre-Op', color: Colors.primary, bg: Colors.status.infoBg },
  pac_cleared: { label: 'PAC Cleared', color: Colors.status.success, bg: Colors.status.successBg },
  consent_verified: { label: 'Consent OK', color: Colors.status.success, bg: Colors.status.successBg },
  checklist_done: { label: 'Checklist Done', color: Colors.status.info, bg: Colors.status.infoBg },
  scheduled: { label: 'Scheduled', color: Colors.primary, bg: Colors.status.infoBg },
  in_progress: { label: 'In Progress', color: Colors.status.warning, bg: Colors.status.warningBg },
  completed: { label: 'Completed', color: Colors.status.success, bg: Colors.status.successBg },
};

export default function PatientCard({
  name, age, gender, diagnosis, surgeryType, time, date,
  isEmergency, status, room, onPress, testID,
}: PatientCardProps) {
  const statusInfo = statusLabels[status] || statusLabels.pending;

  return (
    <TouchableOpacity
      testID={testID}
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={24} color={Colors.primary} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.patientName}>{name}</Text>
          <Text style={styles.ageGender}>{age} yrs / {gender}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Ionicons name="medkit" size={14} color={Colors.text.secondary} />
          <Text style={styles.infoText}>{diagnosis}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="cut" size={14} color={Colors.text.secondary} />
          <Text style={styles.infoText}>{surgeryType}</Text>
        </View>
        <View style={styles.bottomRow}>
          <View style={styles.infoRow}>
            <Ionicons name="time" size={14} color={Colors.text.secondary} />
            <Text style={styles.infoText}>{date} • {time}</Text>
          </View>
          {room && (
            <View style={styles.roomBadge}>
              <Text style={styles.roomText}>{room}</Text>
            </View>
          )}
        </View>
        {isEmergency && (
          <View style={styles.emergencyTag}>
            <Ionicons name="alert-circle" size={14} color={Colors.status.emergency} />
            <Text style={styles.emergencyText}>EMERGENCY</Text>
          </View>
        )}
      </View>

      <View style={styles.arrowContainer}>
        <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.status.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  patientName: {
    ...Typography.bodyBold,
    color: Colors.text.primary,
  },
  ageGender: {
    ...Typography.small,
    color: Colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.round,
  },
  statusText: {
    ...Typography.small,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },
  cardBody: {
    gap: Spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  infoText: {
    ...Typography.caption,
    color: Colors.text.secondary,
    flex: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomBadge: {
    backgroundColor: Colors.status.infoBg,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: Radius.s,
  },
  roomText: {
    ...Typography.small,
    color: Colors.primary,
    fontWeight: '600',
  },
  emergencyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.status.emergencyBg,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.s,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  emergencyText: {
    ...Typography.small,
    color: Colors.status.emergency,
    fontWeight: '700',
  },
  arrowContainer: {
    position: 'absolute',
    right: Spacing.m,
    top: '50%',
  },
});
