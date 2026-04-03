import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../src/constants/theme';

// Yantram logo as base64 or URL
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

interface ModuleCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  bgColor: string;
  iconBgColor: string;
  iconColor: string;
  onPress: () => void;
  disabled?: boolean;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ icon, title, bgColor, iconBgColor, iconColor, onPress, disabled }) => (
  <TouchableOpacity
    style={[styles.moduleCard, { backgroundColor: bgColor }, disabled && styles.disabledCard]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.7}
  >
    <View style={[styles.moduleIconContainer, { backgroundColor: iconBgColor }]}>
      <Ionicons name={icon} size={32} color={iconColor} />
    </View>
    <Text style={[styles.moduleTitle, { color: iconColor }]}>{title}</Text>
  </TouchableOpacity>
);

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image source={{ uri: LOGO_URL }} style={styles.logo} />
            <Text style={styles.headerTitle}>Swaasthya</Text>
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

        {/* Stats Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsContainer}
          contentContainerStyle={styles.statsContent}
        >
          <StatCard
            icon="people-outline"
            iconBgColor={COLORS.opdBlue}
            iconColor={COLORS.primaryBlue}
            value={42}
            label="Today's Patients"
          />
          <StatCard
            icon="alert-circle-outline"
            iconBgColor={COLORS.emergencyRed}
            iconColor={COLORS.error}
            value={3}
            label="Emergency Cases"
          />
          <StatCard
            icon="bed-outline"
            iconBgColor={COLORS.ipdGreen}
            iconColor={COLORS.success}
            value={18}
            label="Beds Available"
          />
        </ScrollView>

        {/* Modules Section */}
        <View style={styles.modulesSection}>
          <Text style={styles.sectionTitle}>Modules</Text>
          <View style={styles.modulesGrid}>
            <ModuleCard
              icon="pulse-outline"
              title="OPD"
              bgColor={COLORS.opdBlue}
              iconBgColor="rgba(47, 110, 219, 0.15)"
              iconColor={COLORS.primaryBlue}
              onPress={() => router.push('/opd')}
            />
            <ModuleCard
              icon="bed-outline"
              title="IPD"
              bgColor={COLORS.ipdGreen}
              iconBgColor="rgba(16, 185, 129, 0.15)"
              iconColor={COLORS.success}
              onPress={() => {}}
              disabled
            />
            <ModuleCard
              icon="analytics-outline"
              title="Triage"
              bgColor={COLORS.triageYellow}
              iconBgColor="rgba(245, 158, 11, 0.15)"
              iconColor={COLORS.warning}
              onPress={() => {}}
              disabled
            />
            <ModuleCard
              icon="medkit-outline"
              title="Emergency"
              bgColor={COLORS.emergencyRed}
              iconBgColor="rgba(239, 68, 68, 0.15)"
              iconColor={COLORS.error}
              onPress={() => {}}
              disabled
            />
            <ModuleCard
              icon="cut-outline"
              title="OT"
              bgColor={COLORS.otPurple}
              iconBgColor="rgba(139, 92, 246, 0.15)"
              iconColor="#8B5CF6"
              onPress={() => {}}
              disabled
            />
          </View>
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerIcon: {
    padding: SPACING.sm,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    marginTop: SPACING.md,
  },
  statsContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    width: 140,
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
  modulesSection: {
    padding: SPACING.lg,
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  moduleCard: {
    width: '47%',
    aspectRatio: 1.2,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  disabledCard: {
    opacity: 0.5,
  },
  moduleIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  moduleTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
