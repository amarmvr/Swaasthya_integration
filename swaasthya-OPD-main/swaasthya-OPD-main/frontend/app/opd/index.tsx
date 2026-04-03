import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_a1082470-8f47-4378-88e4-2f545106ff1d/artifacts/yncxxxut_1639741901981%20%281%29.jpg';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBgColor: string;
  iconColor: string;
  value: string | number;
  label: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, iconBgColor, iconColor, value, label }) => (
  <View style={styles.statCard}>
    <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
      <Ionicons name={icon} size={24} color={iconColor} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
  </View>
);

interface QuickActionProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  bgColor: string;
  iconColor: string;
  onPress: () => void;
}

const QuickAction: React.FC<QuickActionProps> = ({ icon, title, bgColor, iconColor, onPress }) => (
  <TouchableOpacity style={[styles.quickAction, { backgroundColor: bgColor }]} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.quickActionIcon}>
      <Ionicons name={icon} size={28} color={iconColor} />
    </View>
    <Text style={styles.quickActionTitle}>{title}</Text>
  </TouchableOpacity>
);

export default function OPDDashboard() {
  const router = useRouter();
  const { dashboardStats, loadingStats, fetchDashboardStats } = useStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDashboardStats();
    setRefreshing(false);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primaryBlue]} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.gray700} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Image source={{ uri: LOGO_URL }} style={styles.logo} />
            <Text style={styles.headerTitle}>Outpatient Department</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIcon}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.gray700} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.profileAvatar}>
              <Ionicons name="person" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Overview Cards */}
        <View style={styles.overviewSection}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          {loadingStats ? (
            <ActivityIndicator size="large" color={COLORS.primaryBlue} style={styles.loader} />
          ) : (
            <View style={styles.statsGrid}>
              <StatCard
                icon="calendar-outline"
                iconBgColor={COLORS.opdBlue}
                iconColor={COLORS.primaryBlue}
                value={dashboardStats.todays_patients}
                label="Today's Patients"
              />
              <StatCard
                icon="time-outline"
                iconBgColor={COLORS.triageYellow}
                iconColor={COLORS.warning}
                value={dashboardStats.waiting_patients}
                label="Waiting"
              />
              <StatCard
                icon="checkmark-circle-outline"
                iconBgColor={COLORS.ipdGreen}
                iconColor={COLORS.success}
                value={dashboardStats.completed_consultations}
                label="Completed"
              />
              <StatCard
                icon="repeat-outline"
                iconBgColor={COLORS.otPurple}
                iconColor="#8B5CF6"
                value={dashboardStats.followups_scheduled}
                label="Follow-ups"
              />
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <QuickAction
              icon="list-outline"
              title="Patient List"
              bgColor={COLORS.white}
              iconColor={COLORS.primaryBlue}
              onPress={() => router.push('/opd/patients')}
            />
            <QuickAction
              icon="person-add-outline"
              title="Add Patient"
              bgColor={COLORS.white}
              iconColor={COLORS.success}
              onPress={() => router.push('/opd/add-patient')}
            />
            <QuickAction
              icon="document-text-outline"
              title="Reports"
              bgColor={COLORS.white}
              iconColor={COLORS.warning}
              onPress={() => router.push('/opd/reports')}
            />
            <QuickAction
              icon="library-outline"
              title="Resources"
              bgColor={COLORS.white}
              iconColor="#8B5CF6"
              onPress={() => router.push('/opd/resources')}
            />
          </View>
        </View>
      </ScrollView>

      {/* Floating Add Patient Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/opd/add-patient')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
        <Text style={styles.fabText}>Add Patient</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  backButton: {
    padding: SPACING.sm,
    marginRight: SPACING.xs,
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  headerIcon: {
    padding: SPACING.sm,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overviewSection: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  loader: {
    marginVertical: SPACING.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    width: '47%',
    ...SHADOWS.md,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  quickActionsSection: {
    padding: SPACING.lg,
    paddingTop: 0,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  quickAction: {
    width: '47%',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  quickActionIcon: {
    marginBottom: SPACING.sm,
  },
  quickActionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    backgroundColor: COLORS.primaryBlue,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  fabText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
});
