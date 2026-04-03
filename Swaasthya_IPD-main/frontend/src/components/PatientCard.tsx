import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { Patient } from '../constants/data';

interface PatientCardProps {
  patient: Patient;
  onPress: () => void;
}

const getStatusColor = (status: Patient['status']) => {
  switch (status) {
    case 'Critical':
      return COLORS.critical;
    case 'Stable':
      return COLORS.stable;
    case 'Under Observation':
      return COLORS.warning;
    case 'Improving':
      return COLORS.improving;
    case 'Ready for Discharge':
      return COLORS.readyForDischarge;
    default:
      return COLORS.gray;
  }
};

export const PatientCard: React.FC<PatientCardProps> = ({ patient, onPress }) => {
  const statusColor = getStatusColor(patient.status);

  return (
    <TouchableOpacity
      style={[styles.container, SHADOWS.md]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.nameSection}>
          <Text style={styles.name}>{patient.name}</Text>
          <Text style={styles.id}>ID: {patient.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {patient.status}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="person-outline" size={14} color={COLORS.gray} />
          <Text style={styles.infoText}>
            {patient.age} yrs, {patient.gender}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="bed-outline" size={14} color={COLORS.gray} />
          <Text style={styles.infoText}>{patient.bedNumber}</Text>
        </View>
      </View>

      <View style={styles.diagnosisRow}>
        <Ionicons name="medical-outline" size={14} color={COLORS.primary} />
        <Text style={styles.diagnosisText} numberOfLines={1}>
          {patient.diagnosis}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Ionicons name="business-outline" size={12} color={COLORS.gray} />
          <Text style={styles.footerText}>{patient.ward}</Text>
        </View>
        <View style={styles.footerItem}>
          <Ionicons name="calendar-outline" size={12} color={COLORS.gray} />
          <Text style={styles.footerText}>Admitted: {patient.admissionDate}</Text>
        </View>
      </View>

      {patient.deviceConnected && (
        <View style={styles.deviceIndicator}>
          <Ionicons name="wifi" size={12} color={COLORS.success} />
          <Text style={styles.deviceText}>Device Connected</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  nameSection: {
    flex: 1,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  id: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: SPACING.xs,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  infoText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginLeft: SPACING.xs,
  },
  diagnosisRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  diagnosisText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginLeft: SPACING.xs,
  },
  deviceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  deviceText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.success,
    marginLeft: SPACING.xs,
  },
});
