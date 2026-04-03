import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { StatCard } from '../src/components/StatCard';
import { ModuleTile } from '../src/components/ModuleTile';
import { useIPDStore } from '../src/store/ipdStore';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const alerts = useIPDStore((state) => state.alerts);
  const activeAlerts = alerts.filter((a) => !a.dismissed);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning,';
    if (hour < 17) return 'Good Afternoon,';
    return 'Good Evening,';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Custom Header */}
      <View style={[styles.headerContainer, { paddingTop: insets.top + SPACING.sm }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.doctorName}>Dr. Nikita!</Text>
          <Text style={styles.specialty}>Cardiology — Senior Cardiologist</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.notificationContainer}>
            <Ionicons name="notifications-outline" size={26} color={COLORS.darkGray} />
            {activeAlerts.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {activeAlerts.length > 9 ? '9+' : activeAlerts.length}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>NK</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="people-outline"
            value={42}
            label="Today's Patients"
            color={COLORS.primary}
          />
          <StatCard
            icon="alert-circle-outline"
            value={3}
            label="Emergency Cases"
            color={COLORS.error}
          />
          <StatCard
            icon="bed-outline"
            value={18}
            label="Beds Available"
            color={COLORS.success}
          />
        </View>

        {/* Modules Section */}
        <Text style={styles.sectionTitle}>Modules</Text>
        <View style={styles.modulesGrid}>
          <ModuleTile
            icon="medical-outline"
            label="OPD"
            backgroundColor={COLORS.opdBlue}
            iconColor={COLORS.primary}
            onPress={() => {}}
          />
          <ModuleTile
            icon="bed-outline"
            label="IPD"
            backgroundColor={COLORS.ipdGreen}
            iconColor="#2E7D32"
            onPress={() => router.push('/ipd-dashboard')}
          />
          <ModuleTile
            icon="pulse-outline"
            label="Triage"
            backgroundColor={COLORS.triageYellow}
            iconColor="#F57C00"
            onPress={() => {}}
          />
          <ModuleTile
            icon="medkit-outline"
            label="Emergency"
            backgroundColor={COLORS.emergencyPink}
            iconColor="#C62828"
            onPress={() => {}}
          />
          <ModuleTile
            icon="cut-outline"
            label="Surgery"
            backgroundColor={COLORS.surgeryPurple}
            iconColor="#7B1FA2"
            onPress={() => {}}
          />
          <ModuleTile
            icon="flask-outline"
            label="Lab"
            backgroundColor="#E0F7FA"
            iconColor="#00796B"
            onPress={() => {}}
          />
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: {
    fontSize: FONT_SIZE.md,
    color: COLORS.gray,
  },
  doctorName: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: '700',
    color: COLORS.darkGray,
    marginTop: SPACING.xs,
  },
  specialty: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  notificationContainer: {
    position: 'relative',
    padding: SPACING.sm,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.base,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.darkGray,
    marginBottom: SPACING.md,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
