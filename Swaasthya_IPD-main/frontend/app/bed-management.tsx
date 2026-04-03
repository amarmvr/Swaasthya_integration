import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { useIPDStore } from '../src/store/ipdStore';

const WARDS = [
  { name: 'Cardiology Ward', prefix: 'CW', beds: 20 },
  { name: 'General Surgery', prefix: 'GS', beds: 30 },
  { name: 'Pulmonology Ward', prefix: 'PW', beds: 15 },
  { name: 'Medicine Ward', prefix: 'MW', beds: 25 },
  { name: 'Orthopedic Ward', prefix: 'OW', beds: 20 },
  { name: 'Neurology Ward', prefix: 'NW', beds: 10 },
];

export default function BedManagement() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { patients, wardStats } = useIPDStore();

  const getWardOccupancy = (wardName: string) => {
    return patients.filter((p) => p.ward === wardName).length;
  };

  const getPatientByBed = (bedNumber: string) => {
    return patients.find((p) => p.bedNumber === bedNumber);
  };

  const getStatusColor = (status?: string) => {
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
        return COLORS.lightGray;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header title="Bed Management" showBack showNotification={false} showProfile={false} />

      {/* Summary Stats */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, SHADOWS.sm]}>
          <Text style={styles.summaryValue}>{wardStats.totalBeds}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={[styles.summaryCard, SHADOWS.sm, { backgroundColor: '#FFF3E0' }]}>
          <Text style={[styles.summaryValue, { color: '#F57C00' }]}>{wardStats.occupiedBeds}</Text>
          <Text style={styles.summaryLabel}>Occupied</Text>
        </View>
        <View style={[styles.summaryCard, SHADOWS.sm, { backgroundColor: '#E8F5E9' }]}>
          <Text style={[styles.summaryValue, { color: '#2E7D32' }]}>{wardStats.availableBeds}</Text>
          <Text style={styles.summaryLabel}>Available</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {WARDS.map((ward) => {
          const occupancy = getWardOccupancy(ward.name);
          const occupancyPercent = Math.round((occupancy / ward.beds) * 100);

          return (
            <View key={ward.name} style={[styles.wardCard, SHADOWS.md]}>
              <View style={styles.wardHeader}>
                <Text style={styles.wardName}>{ward.name}</Text>
                <View style={styles.wardStats}>
                  <Text style={styles.wardOccupancy}>
                    {occupancy}/{ward.beds}
                  </Text>
                  <Text style={[
                    styles.wardPercent,
                    { color: occupancyPercent > 80 ? COLORS.critical : occupancyPercent > 50 ? COLORS.warning : COLORS.success }
                  ]}>
                    ({occupancyPercent}%)
                  </Text>
                </View>
              </View>

              {/* Occupancy Bar */}
              <View style={styles.occupancyBar}>
                <View
                  style={[
                    styles.occupancyFill,
                    {
                      width: `${occupancyPercent}%`,
                      backgroundColor: occupancyPercent > 80 ? COLORS.critical : occupancyPercent > 50 ? COLORS.warning : COLORS.success,
                    },
                  ]}
                />
              </View>

              {/* Bed Grid */}
              <View style={styles.bedGrid}>
                {Array.from({ length: ward.beds }, (_, i) => {
                  const bedNumber = `${ward.prefix}-${(i + 1).toString().padStart(3, '0')}`;
                  const patient = getPatientByBed(bedNumber);
                  const isOccupied = !!patient;

                  return (
                    <TouchableOpacity
                      key={bedNumber}
                      style={[
                        styles.bedCell,
                        isOccupied && { backgroundColor: `${getStatusColor(patient?.status)}20` },
                      ]}
                      onPress={() => patient && router.push(`/patient/${patient.id}`)}
                      disabled={!isOccupied}
                    >
                      <Ionicons
                        name={isOccupied ? 'bed' : 'bed-outline'}
                        size={16}
                        color={isOccupied ? getStatusColor(patient?.status) : COLORS.lightGray}
                      />
                      <Text style={[
                        styles.bedNumber,
                        isOccupied && { color: getStatusColor(patient?.status) },
                      ]}>
                        {i + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}

        {/* Legend */}
        <View style={[styles.legendCard, SHADOWS.sm]}>
          <Text style={styles.legendTitle}>Legend</Text>
          <View style={styles.legendGrid}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.critical }]} />
              <Text style={styles.legendText}>Critical</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
              <Text style={styles.legendText}>Observation</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.stable }]} />
              <Text style={styles.legendText}>Stable</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.improving }]} />
              <Text style={styles.legendText}>Improving</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.readyForDischarge }]} />
              <Text style={styles.legendText}>Ready</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.lightGray }]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    justifyContent: 'space-between',
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  summaryValue: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.darkGray,
  },
  summaryLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
  },
  wardCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  wardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  wardName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  wardStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wardOccupancy: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
  },
  wardPercent: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  occupancyBar: {
    height: 6,
    backgroundColor: COLORS.lightGray,
    borderRadius: 3,
    marginBottom: SPACING.md,
  },
  occupancyFill: {
    height: '100%',
    borderRadius: 3,
  },
  bedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  bedCell: {
    width: '10%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: BORDER_RADIUS.sm,
    margin: 1,
  },
  bedNumber: {
    fontSize: 8,
    color: COLORS.lightGray,
    marginTop: 1,
  },
  legendCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  legendTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
    marginBottom: SPACING.sm,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '33%',
    marginVertical: SPACING.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.xs,
  },
  legendText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
  },
});
