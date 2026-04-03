import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../src/theme/colors';

const statsData = [
  { icon: 'people', label: "Today's Patients", value: '42', color: Colors.primary, bg: Colors.status.infoBg },
  { icon: 'alert-circle', label: 'Emergency Cases', value: '3', color: Colors.status.emergency, bg: Colors.status.emergencyBg },
  { icon: 'bed', label: 'Beds Available', value: '18', color: Colors.status.success, bg: Colors.status.successBg },
];

const modules = [
  { id: 'opd', label: 'OPD', icon: 'stethoscope', color: '#2F6EDB', bg: Colors.modules.opd, route: null },
  { id: 'ipd', label: 'IPD', icon: 'hospital-box', color: '#2ECC71', bg: Colors.modules.ipd, route: null },
  { id: 'triage', label: 'Triage', icon: 'pulse', color: '#F5A623', bg: Colors.modules.triage, route: null },
  { id: 'emergency', label: 'Emergency', icon: 'ambulance', color: '#E74C3C', bg: Colors.modules.emergency, route: null },
  { id: 'ot', label: 'OT', icon: 'scissors-cutting', color: '#8E44AD', bg: Colors.modules.ot, route: '/ot' },
];

export default function HomeDashboard() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../assets/images/yantram-logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle}>SWAASTHYA</Text>
          <TouchableOpacity testID="home-notifications-btn" style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        {/* Stats Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
        >
          {statsData.map((stat, i) => (
            <View key={i} testID={`home-stat-${i}`} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.bg }]}>
                <Ionicons name={stat.icon as any} size={20} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Modules Section */}
        <Text style={styles.sectionTitle}>Modules</Text>
        <View style={styles.modulesGrid}>
          {modules.map((mod) => (
            <TouchableOpacity
              key={mod.id}
              testID={`module-${mod.id}-tile`}
              style={[styles.moduleTile, { backgroundColor: mod.bg }]}
              onPress={() => mod.route && router.push(mod.route as any)}
              activeOpacity={mod.route ? 0.7 : 1}
            >
              <View style={[styles.moduleIconBg, { backgroundColor: `${mod.color}20` }]}>
                <MaterialCommunityIcons
                  name={mod.icon as any}
                  size={28}
                  color={mod.color}
                />
              </View>
              <Text style={[styles.moduleLabel, { color: mod.color }]}>{mod.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.m,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.primary,
    marginLeft: Spacing.s,
    flex: 1,
    letterSpacing: 1,
  },
  notifBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.status.emergency,
  },
  statsRow: {
    paddingVertical: Spacing.s,
    gap: Spacing.s,
  },
  statCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.l,
    padding: Spacing.m,
    width: 130,
    ...Shadows.card,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  statValue: {
    ...Typography.h1,
    color: Colors.text.primary,
  },
  statLabel: {
    ...Typography.small,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  sectionTitle: {
    ...Typography.h2,
    color: Colors.text.primary,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.m,
  },
  moduleTile: {
    width: '47%',
    aspectRatio: 1.2,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  moduleIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  moduleLabel: {
    ...Typography.bodyBold,
    fontSize: 17,
  },
});
