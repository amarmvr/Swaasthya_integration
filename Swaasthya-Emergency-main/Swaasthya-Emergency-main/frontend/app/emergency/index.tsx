import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, Radius, Shadows, ZoneType, getZoneColor, getZoneLabel } from '../../src/theme';
import { useStore } from '../../src/data/store';

const logo = require('../../assets/images/yantram-logo.jpg');

const zones: { key: ZoneType; icon: keyof typeof Ionicons.glyphMap; subtitle: string }[] = [
  { key: 'red', icon: 'warning', subtitle: 'Critical Care' },
  { key: 'yellow', icon: 'alert-circle', subtitle: 'Urgent Care' },
  { key: 'green', icon: 'checkmark-circle', subtitle: 'Stable Care' },
];

export default function EmergencyDashboard() {
  const router = useRouter();
  const { getZoneCounts } = useStore();
  const counts = getZoneCounts();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="back-to-home" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Image source={logo} style={styles.logo} />
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Emergency Department</Text>
            <Text style={styles.headerSub}>Swaasthya Hospital</Text>
          </View>
          <TouchableOpacity testID="em-notifications" style={styles.bellWrap}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.avatar}><Text style={styles.avatarText}>NK</Text></View>
        </View>

        {/* Zone Overview Cards */}
        <Text style={styles.sectionTitle}>Zone Overview</Text>
        <View style={styles.overviewRow}>
          {zones.map((z) => {
            const color = getZoneColor(z.key);
            const count = counts[z.key];
            return (
              <View key={z.key} style={[styles.overviewCard, Shadows.sm, { borderLeftColor: color, borderLeftWidth: 4 }]}>
                <View style={[styles.overviewIcon, { backgroundColor: `${color}20` }]}>
                  <Ionicons name={z.icon} size={22} color={color} />
                </View>
                <Text style={[styles.overviewCount, { color }]}>{count}</Text>
                <Text style={styles.overviewLabel}>{z.key.charAt(0).toUpperCase() + z.key.slice(1)} Zone</Text>
              </View>
            );
          })}
        </View>

        {/* Zone Tiles */}
        <Text style={styles.sectionTitle}>Select Zone</Text>
        {zones.map((z) => {
          const color = getZoneColor(z.key);
          const bgMap = { red: Colors.zones.redBg, yellow: Colors.zones.yellowBg, green: Colors.zones.greenBg };
          return (
            <TouchableOpacity
              key={z.key}
              testID={`zone-tile-${z.key}`}
              style={[styles.zoneTile, Shadows.md, { backgroundColor: bgMap[z.key] }]}
              activeOpacity={0.7}
              onPress={() => router.push(`/emergency/zone/${z.key}` as any)}
            >
              <View style={[styles.zoneTileIcon, { backgroundColor: `${color}30` }]}>
                <Ionicons name={z.icon} size={32} color={color} />
              </View>
              <View style={styles.zoneTileInfo}>
                <Text style={[styles.zoneTileName, { color }]}>{getZoneLabel(z.key)}</Text>
                <Text style={styles.zoneTileSub}>{counts[z.key]} patient{counts[z.key] !== 1 ? 's' : ''} currently in zone</Text>
              </View>
              <View style={[styles.zoneTileCountBadge, { backgroundColor: color }]}>
                <Text style={styles.zoneTileCountText}>{counts[z.key]}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={color} />
            </TouchableOpacity>
          );
        })}

        {/* Quick Stats */}
        <Text style={styles.sectionTitle}>Department Summary</Text>
        <View style={[styles.summaryCard, Shadows.sm]}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Patients</Text>
            <Text style={styles.summaryValue}>{counts.red + counts.yellow + counts.green}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Critical Alerts</Text>
            <Text style={[styles.summaryValue, { color: Colors.error }]}>{counts.red}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Avg Wait Time</Text>
            <Text style={styles.summaryValue}>35 min</Text>
          </View>
        </View>

        {/* Home Button */}
        <TouchableOpacity
          testID="home-btn"
          style={styles.homeBtn}
          onPress={() => router.push('/' as any)}
        >
          <Ionicons name="home-outline" size={20} color={Colors.primary} />
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: Spacing.sm, marginRight: Spacing.xs },
  logo: { width: 36, height: 36, borderRadius: 18, marginRight: Spacing.sm },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text.primary },
  headerSub: { fontSize: FontSize.xs, color: Colors.text.secondary },
  bellWrap: { padding: Spacing.sm },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm,
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: FontSize.xs },
  sectionTitle: {
    fontSize: FontSize.lg, fontWeight: '700',
    color: Colors.text.primary, paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xxl, marginBottom: Spacing.md,
  },
  overviewRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.xl, gap: Spacing.md,
  },
  overviewCard: {
    flex: 1, backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center',
  },
  overviewIcon: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xs,
  },
  overviewCount: { fontSize: FontSize.xxxl, fontWeight: '800' },
  overviewLabel: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 2 },
  zoneTile: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    borderRadius: Radius.xl, padding: Spacing.lg,
  },
  zoneTileIcon: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  zoneTileInfo: { flex: 1 },
  zoneTileName: { fontSize: FontSize.base, fontWeight: '700' },
  zoneTileSub: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 2 },
  zoneTileCountBadge: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm,
  },
  zoneTileCountText: { color: '#fff', fontWeight: '700', fontSize: FontSize.sm },
  summaryCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    marginHorizontal: Spacing.xl, padding: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  summaryLabel: { fontSize: FontSize.sm, color: Colors.text.secondary },
  summaryValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text.primary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.xs },
  homeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: Spacing.xl, marginTop: Spacing.xxl,
    paddingVertical: Spacing.md, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.primary, gap: Spacing.sm,
  },
  homeBtnText: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.base },
});
