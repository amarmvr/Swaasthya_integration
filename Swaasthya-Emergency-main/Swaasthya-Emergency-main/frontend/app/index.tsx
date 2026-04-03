import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, Radius, Shadows } from '../src/theme';
import { useStore } from '../src/data/store';

const logo = require('../assets/images/yantram-logo.jpg');

const modules = [
  { key: 'opd', label: 'OPD', icon: 'medkit-outline' as const, bg: '#E8F0FE', color: '#2F6EDB', route: null },
  { key: 'ipd', label: 'IPD', icon: 'bed-outline' as const, bg: '#E8F5E9', color: '#2ECC71', route: null },
  { key: 'triage', label: 'Triage', icon: 'pulse-outline' as const, bg: '#FEF5E9', color: '#F5A623', route: null },
  { key: 'emergency', label: 'Emergency', icon: 'medkit' as const, bg: '#FDEDEC', color: '#E74C3C', route: '/emergency' },
  { key: 'ot', label: 'OT', icon: 'cut-outline' as const, bg: '#F3E8FD', color: '#9B59B6', route: null },
  { key: 'pharmacy', label: 'Pharmacy', icon: 'flask-outline' as const, bg: '#E0F7FA', color: '#00ACC1', route: null },
];

export default function HomeScreen() {
  const router = useRouter();
  const { getZoneCounts, patients } = useStore();
  const counts = getZoneCounts();
  const emergencyCases = counts.red + counts.yellow + counts.green;

  const stats = [
    { label: "Today's Patients", value: 42, icon: 'people-outline' as const, color: '#2F6EDB', bg: '#E8F0FE' },
    { label: 'Emergency Cases', value: emergencyCases, icon: 'alert-circle-outline' as const, color: '#E74C3C', bg: '#FDEDEC' },
    { label: 'Beds Available', value: 18, icon: 'bed-outline' as const, color: '#2ECC71', bg: '#E8F5E9' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image source={logo} style={styles.logo} />
            <View style={styles.greeting}>
              <Text style={styles.greetText}>Good Morning,</Text>
              <Text style={styles.doctorName}>Dr. Nikita!</Text>
              <Text style={styles.speciality}>Cardiology — Senior Cardiologist</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity testID="notification-bell" style={styles.bellWrap}>
              <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
              <View style={styles.badge}><Text style={styles.badgeText}>3</Text></View>
            </TouchableOpacity>
            <View style={styles.avatar}><Text style={styles.avatarText}>NK</Text></View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={[styles.statCard, Shadows.sm]}>
              <View style={[styles.statIcon, { backgroundColor: s.bg }]}>
                <Ionicons name={s.icon} size={20} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Modules */}
        <Text style={styles.sectionTitle}>Modules</Text>
        <View style={styles.modulesGrid}>
          {modules.map((m) => (
            <TouchableOpacity
              key={m.key}
              testID={`module-tile-${m.key}`}
              style={[styles.moduleTile, { backgroundColor: m.bg }]}
              activeOpacity={0.7}
              onPress={() => m.route && router.push(m.route as any)}
            >
              <View style={[styles.moduleIconWrap, { backgroundColor: `${m.color}20` }]}>
                <Ionicons name={m.icon} size={28} color={m.color} />
              </View>
              <Text style={[styles.moduleLabel, { color: m.color }]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  logo: { width: 44, height: 44, borderRadius: 22, marginRight: Spacing.md },
  greeting: { flex: 1 },
  greetText: { fontSize: FontSize.sm, color: Colors.text.secondary },
  doctorName: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text.primary },
  speciality: { fontSize: FontSize.xs, color: Colors.primary, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  bellWrap: { position: 'relative', padding: Spacing.sm },
  badge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: Colors.error, borderRadius: 10,
    width: 18, height: 18, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: FontSize.sm },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  statCard: {
    flex: 1, backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md,
    alignItems: 'center',
  },
  statIcon: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
  },
  statValue: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.text.secondary, textAlign: 'center', marginTop: 2 },
  sectionTitle: {
    fontSize: FontSize.xl, fontWeight: '700',
    color: Colors.text.primary, paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xxl, marginBottom: Spacing.lg,
  },
  modulesGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.xl, gap: Spacing.md,
  },
  moduleTile: {
    width: '47.5%', aspectRatio: 1.2,
    borderRadius: Radius.xl, alignItems: 'center',
    justifyContent: 'center', ...Shadows.sm,
  },
  moduleIconWrap: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
  },
  moduleLabel: { fontSize: FontSize.base, fontWeight: '600' },
});
