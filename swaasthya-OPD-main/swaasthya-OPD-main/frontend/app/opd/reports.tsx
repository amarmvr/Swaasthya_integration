import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

export default function ReportsScreen() {
  const router = useRouter();
  const { patients, fetchPatients, loadingPatients } = useStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPatients();
    setRefreshing(false);
  }, []);

  // Calculate statistics
  const stats = {
    totalPatients: patients.length,
    waiting: patients.filter(p => p.status === 'Waiting').length,
    inConsultation: patients.filter(p => p.status === 'In Consultation').length,
    completed: patients.filter(p => p.status === 'Completed').length,
    followUp: patients.filter(p => p.status === 'Follow-up').length,
  };

  // Department-wise breakdown
  const departmentStats = patients.reduce((acc: Record<string, number>, patient) => {
    acc[patient.department] = (acc[patient.department] || 0) + 1;
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reports & Analytics</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primaryBlue]} />
        }
      >
        {loadingPatients ? (
          <ActivityIndicator size="large" color={COLORS.primaryBlue} style={styles.loader} />
        ) : (
          <>
            {/* Summary Card */}
            <View style={styles.summaryCard}>
              <Text style={styles.cardTitle}>Today's Summary</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{stats.totalPatients}</Text>
                  <Text style={styles.summaryLabel}>Total Patients</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: COLORS.warning }]}>{stats.waiting}</Text>
                  <Text style={styles.summaryLabel}>Waiting</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: COLORS.primaryBlue }]}>{stats.inConsultation}</Text>
                  <Text style={styles.summaryLabel}>In Consultation</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: COLORS.success }]}>{stats.completed}</Text>
                  <Text style={styles.summaryLabel}>Completed</Text>
                </View>
              </View>
            </View>

            {/* Status Distribution */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Status Distribution</Text>
              <View style={styles.statusBar}>
                {stats.totalPatients > 0 ? (
                  <>
                    <View style={[
                      styles.statusSegment,
                      {
                        flex: stats.waiting / stats.totalPatients,
                        backgroundColor: COLORS.warning,
                        borderTopLeftRadius: BORDER_RADIUS.full,
                        borderBottomLeftRadius: BORDER_RADIUS.full,
                      }
                    ]} />
                    <View style={[
                      styles.statusSegment,
                      { flex: stats.inConsultation / stats.totalPatients, backgroundColor: COLORS.primaryBlue }
                    ]} />
                    <View style={[
                      styles.statusSegment,
                      { flex: stats.completed / stats.totalPatients, backgroundColor: COLORS.success }
                    ]} />
                    <View style={[
                      styles.statusSegment,
                      {
                        flex: stats.followUp / stats.totalPatients,
                        backgroundColor: '#8B5CF6',
                        borderTopRightRadius: BORDER_RADIUS.full,
                        borderBottomRightRadius: BORDER_RADIUS.full,
                      }
                    ]} />
                  </>
                ) : (
                  <View style={[styles.statusSegment, { flex: 1, backgroundColor: COLORS.gray200, borderRadius: BORDER_RADIUS.full }]} />
                )}
              </View>
              <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
                  <Text style={styles.legendText}>Waiting</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.primaryBlue }]} />
                  <Text style={styles.legendText}>In Consultation</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
                  <Text style={styles.legendText}>Completed</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#8B5CF6' }]} />
                  <Text style={styles.legendText}>Follow-up</Text>
                </View>
              </View>
            </View>

            {/* Department-wise Breakdown */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Department-wise Patients</Text>
              {Object.keys(departmentStats).length === 0 ? (
                <Text style={styles.emptyText}>No data available</Text>
              ) : (
                Object.entries(departmentStats)
                  .sort((a, b) => b[1] - a[1])
                  .map(([dept, count]) => (
                    <View key={dept} style={styles.deptRow}>
                      <View style={styles.deptInfo}>
                        <View style={styles.deptIcon}>
                          <Ionicons name="medical" size={16} color={COLORS.primaryBlue} />
                        </View>
                        <Text style={styles.deptName}>{dept}</Text>
                      </View>
                      <View style={styles.deptStats}>
                        <View style={styles.deptBar}>
                          <View style={[
                            styles.deptBarFill,
                            { width: `${(count / stats.totalPatients) * 100}%` }
                          ]} />
                        </View>
                        <Text style={styles.deptCount}>{count}</Text>
                      </View>
                    </View>
                  ))
              )}
            </View>

            {/* Quick Stats Cards */}
            <View style={styles.quickStatsGrid}>
              <View style={[styles.quickStatCard, { backgroundColor: COLORS.opdBlue }]}>
                <Ionicons name="repeat" size={28} color={COLORS.primaryBlue} />
                <Text style={[styles.quickStatValue, { color: COLORS.primaryBlue }]}>{stats.followUp}</Text>
                <Text style={styles.quickStatLabel}>Follow-ups Scheduled</Text>
              </View>
              <View style={[styles.quickStatCard, { backgroundColor: COLORS.ipdGreen }]}>
                <Ionicons name="checkmark-done" size={28} color={COLORS.success} />
                <Text style={[styles.quickStatValue, { color: COLORS.success }]}>{stats.completed}</Text>
                <Text style={styles.quickStatLabel}>Completed Today</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  backButton: {
    padding: SPACING.sm,
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
    padding: SPACING.md,
  },
  loader: {
    marginTop: SPACING.xxl,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  cardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  summaryItem: {
    width: '50%',
    paddingVertical: SPACING.md,
  },
  summaryValue: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  statusBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  statusSegment: {
    height: '100%',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  legendText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: SPACING.lg,
  },
  deptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  deptInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deptIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.opdBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  deptName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    flex: 1,
  },
  deptStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  deptBar: {
    width: 60,
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  deptBarFill: {
    height: '100%',
    backgroundColor: COLORS.primaryBlue,
    borderRadius: 3,
  },
  deptCount: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    width: 24,
    textAlign: 'right',
  },
  quickStatsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  quickStatCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  quickStatValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  quickStatLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
