import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const HORIZONTAL_PAD = 20;

const COLORS = {
  primary: '#2F6EDB',
  accent: '#F5A623',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  error: '#E74C3C',
  softBlue: '#E3F2FD',
  softGreen: '#E8F5E9',
  softYellow: '#FFFDE7',
  softRed: '#FFEBEE',
  softPurple: '#F3E5F5',
  iconBlue: '#1565C0',
  iconGreen: '#2E7D32',
  iconYellow: '#F9A825',
  iconRed: '#C62828',
  iconPurple: '#6A1B9A',
};

interface StatusCardData {
  title: string;
  value: string;
  icon: string;
  iconLib: 'ionicons' | 'material';
  color: string;
  bgColor: string;
}

interface ModuleData {
  name: string;
  icon: string;
  iconLib: 'ionicons' | 'material';
  color: string;
  bgColor: string;
  iconColor: string;
}

const STATUS_CARDS: StatusCardData[] = [
  {
    title: "Today's Patients",
    value: '42',
    icon: 'people-outline',
    iconLib: 'ionicons',
    color: COLORS.primary,
    bgColor: '#EEF4FF',
  },
  {
    title: 'Emergency Cases',
    value: '3',
    icon: 'alert-circle-outline',
    iconLib: 'ionicons',
    color: COLORS.iconRed,
    bgColor: '#FFF5F5',
  },
  {
    title: 'Beds Available',
    value: '18',
    icon: 'bed-outline',
    iconLib: 'ionicons',
    color: COLORS.iconGreen,
    bgColor: '#F0FFF4',
  },
  {
    title: 'Pending Tasks',
    value: '7',
    icon: 'clipboard-outline',
    iconLib: 'ionicons',
    color: COLORS.accent,
    bgColor: '#FFFBEB',
  },
];

const MODULES: ModuleData[] = [
  {
    name: 'OPD',
    icon: 'stethoscope',
    iconLib: 'material',
    color: COLORS.iconBlue,
    bgColor: COLORS.softBlue,
    iconColor: COLORS.iconBlue,
  },
  {
    name: 'IPD',
    icon: 'bed-outline',
    iconLib: 'ionicons',
    color: COLORS.iconGreen,
    bgColor: COLORS.softGreen,
    iconColor: COLORS.iconGreen,
  },
  {
    name: 'Triage',
    icon: 'pulse',
    iconLib: 'ionicons',
    color: COLORS.iconYellow,
    bgColor: COLORS.softYellow,
    iconColor: COLORS.iconYellow,
  },
  {
    name: 'Emergency',
    icon: 'medical-bag',
    iconLib: 'material',
    color: COLORS.iconRed,
    bgColor: COLORS.softRed,
    iconColor: COLORS.iconRed,
  },
  {
    name: 'OT',
    icon: 'cut-outline',
    iconLib: 'ionicons',
    color: COLORS.iconPurple,
    bgColor: COLORS.softPurple,
    iconColor: COLORS.iconPurple,
  },
];

function StatusCard({ item, index }: { item: StatusCardData; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay: index * 100,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, index]);

  return (
    <Animated.View
      style={[
        styles.statusCard,
        { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
      ]}
      testID={`status-card-${item.title.toLowerCase().replace(/['\s]/g, '-')}`}
    >
      <View style={[styles.statusIconBg, { backgroundColor: item.bgColor }]}>
        <Ionicons name={item.icon as any} size={22} color={item.color} />
      </View>
      <Text style={styles.statusValue}>{item.value}</Text>
      <Text style={styles.statusTitle} numberOfLines={2}>{item.title}</Text>
    </Animated.View>
  );
}

function ModuleCard({ item, index }: { item: ModuleData; index: number }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      delay: 300 + index * 80,
      useNativeDriver: true,
      tension: 50,
      friction: 7,
    }).start();
  }, [scaleAnim, index]);

  const IconComponent = item.iconLib === 'material' ? MaterialCommunityIcons : Ionicons;

  return (
    <Animated.View
      style={[
        styles.moduleCardWrapper,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <TouchableOpacity
        testID={`module-card-${item.name.toLowerCase()}`}
        style={[styles.moduleCard, { backgroundColor: item.bgColor }]}
        activeOpacity={0.7}
      >
        <View style={[styles.moduleIconCircle, { backgroundColor: `${item.iconColor}15` }]}>
          <IconComponent name={item.icon as any} size={32} color={item.iconColor} />
        </View>
        <Text style={[styles.moduleName, { color: item.color }]}>{item.name}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const alertPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(alertPulse, { toValue: 1.02, duration: 1000, useNativeDriver: true }),
        Animated.timing(alertPulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [alertPulse]);

  return (
    <SafeAreaView style={styles.safeArea} testID="dashboard-screen">
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header */}
        <View style={styles.header} testID="dashboard-header">
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.doctorName}>Dr. Nikita!</Text>
            <Text style={styles.subtitle}>Cardiology — Senior Cardiologist</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              testID="notification-bell"
              style={styles.notificationBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.avatar} testID="profile-avatar">
              <Text style={styles.avatarText}>NK</Text>
            </View>
          </View>
        </View>

        {/* Status Cards */}
        <View style={styles.section}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusRow}
            testID="status-cards-scroll"
          >
            {STATUS_CARDS.map((card, idx) => (
              <StatusCard key={card.title} item={card} index={idx} />
            ))}
          </ScrollView>
        </View>

        {/* Modules Section */}
        <View style={styles.section} testID="modules-section">
          <Text style={styles.sectionTitle}>Modules</Text>
          <View style={styles.modulesGrid}>
            {MODULES.map((mod, idx) => (
              <ModuleCard key={mod.name} item={mod} index={idx} />
            ))}
          </View>
        </View>

        {/* Critical Alerts Panel */}
        <Animated.View
          style={[styles.alertsPanel, { transform: [{ scale: alertPulse }] }]}
          testID="critical-alerts-panel"
        >
          <View style={styles.alertsHeader}>
            <View style={styles.alertsIconContainer}>
              <Ionicons name="alert-circle" size={22} color={COLORS.error} />
            </View>
            <Text style={styles.alertsTitle}>Critical Alerts</Text>
          </View>
          <View style={styles.alertItem}>
            <View style={styles.alertDot} />
            <Text style={styles.alertText}>
              Emergency patient arrival — ETA 5 minutes
            </Text>
          </View>
          <View style={[styles.alertItem, { borderBottomWidth: 0 }]}>
            <View style={[styles.alertDot, { backgroundColor: COLORS.accent }]} />
            <Text style={styles.alertText}>
              ICU Bed 12 — Vitals require immediate review
            </Text>
          </View>
        </Animated.View>

        {/* Bottom spacing */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: HORIZONTAL_PAD,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  doctorName: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
    marginTop: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: COLORS.error,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // Status Cards
  section: {
    marginBottom: 24,
  },
  statusRow: {
    paddingHorizontal: HORIZONTAL_PAD,
    gap: CARD_GAP,
  },
  statusCard: {
    width: 140,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  statusTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
    lineHeight: 16,
  },
  // Modules
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    paddingHorizontal: HORIZONTAL_PAD,
    marginBottom: 16,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PAD,
    gap: CARD_GAP,
  },
  moduleCardWrapper: {
    width: (SCREEN_WIDTH - HORIZONTAL_PAD * 2 - CARD_GAP) / 2,
  },
  moduleCard: {
    aspectRatio: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  moduleIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleName: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  // Alerts
  alertsPanel: {
    marginHorizontal: HORIZONTAL_PAD,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  alertsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  alertsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.softRed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  alertsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  alertDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    marginRight: 12,
  },
  alertText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
    flex: 1,
    lineHeight: 20,
  },
});
