import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, RefreshControl, ActivityIndicator, Dimensions, Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';

const { width } = Dimensions.get('window');
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const C = {
  primary: '#2F6EDB', bg: '#F4F7FB', white: '#FFFFFF',
  red: '#E74C3C', yellow: '#F5A623', green: '#2ECC71',
  text: '#111827', textSec: '#6B7280',
  redBg: '#FDE8E8', yellowBg: '#FEF3C7', greenBg: '#DCFCE7', blueBg: '#DBEAFE',
};

const QUICK_ACTIONS = [
  { id: 'assessment', label: 'Patient\nAssessment', icon: 'clipboard-pulse', color: C.primary, bg: C.blueBg, lib: 'MaterialCommunity', route: '/triage/assessment' },
  { id: 'queue', label: 'Patient\nQueue', icon: 'people', color: C.green, bg: C.greenBg, lib: 'Ionicons', isQueue: true },
  { id: 'vitals', label: 'Vital\nMonitoring', icon: 'heart-pulse', color: C.red, bg: C.redBg, lib: 'MaterialCommunity' },
  { id: 'reports', label: 'Reports', icon: 'bar-chart', color: C.yellow, bg: C.yellowBg, lib: 'Ionicons' },
];

function ZoneBadge({ zone }: { zone: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    RED: { bg: C.redBg, color: C.red, label: 'Critical' },
    YELLOW: { bg: C.yellowBg, color: C.yellow, label: 'Urgent' },
    GREEN: { bg: C.greenBg, color: C.green, label: 'Stable' },
  };
  const z = map[zone] || map.GREEN;
  return (
    <View style={[styles.zoneBadge, { backgroundColor: z.bg }]}>
      <Text style={[styles.zoneBadgeText, { color: z.color }]}>{z.label}</Text>
    </View>
  );
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function TriageDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ red: 0, yellow: 0, green: 0, total: 0 });
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/triage/stats`),
        fetch(`${BACKEND_URL}/api/triage/recent-activity`),
      ]);
      if (sRes.ok) setStats(await sRes.json());
      if (aRes.ok) setActivity(await aRes.json());
    } catch (e) {
      setStats({ red: 2, yellow: 4, green: 5, total: 11 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Auto-refresh when screen comes into focus (e.g., returning from assessment)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Image source={require('../../assets/images/yantram-logo.png')} style={styles.logo} />
          <Text style={styles.headerTitle}>Triage</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity testID="notif-btn" style={styles.iconBtn}>
            <Ionicons name="notifications" size={20} color={C.textSec} />
            <View style={styles.badge}><Text style={styles.badgeText}>3</Text></View>
          </TouchableOpacity>
          <View style={styles.avatar}><Text style={styles.avatarText}>NK</Text></View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
      >
        {loading ? (
          <ActivityIndicator size="large" color={C.primary} style={{ marginTop: 60 }} />
        ) : (
          <>
            {/* Zone Status Cards */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Current Status</Text>
              <View style={styles.zoneRow}>
                {[
                  { zone: 'RED', count: stats.red, label: 'Red Zone', sub: 'Critical', bg: C.redBg, color: C.red, icon: 'alert-circle' },
                  { zone: 'YELLOW', count: stats.yellow, label: 'Yellow Zone', sub: 'Urgent', bg: C.yellowBg, color: C.yellow, icon: 'warning' },
                  { zone: 'GREEN', count: stats.green, label: 'Green Zone', sub: 'Stable', bg: C.greenBg, color: C.green, icon: 'checkmark-circle' },
                ].map((z) => (
                  <View key={z.zone} testID={`zone-${z.zone.toLowerCase()}`} style={[styles.zoneCard, { backgroundColor: z.bg }]}>
                    <Ionicons name={z.icon as any} size={22} color={z.color} />
                    <Text style={[styles.zoneCount, { color: z.color }]}>{z.count}</Text>
                    <Text style={[styles.zoneLabel, { color: z.color }]}>{z.label}</Text>
                    <Text style={[styles.zoneSub, { color: z.color }]}>{z.sub}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.actionGrid}>
                {QUICK_ACTIONS.map((a) => (
                  <TouchableOpacity
                    key={a.id}
                    testID={`action-${a.id}`}
                    style={[styles.actionCard, { backgroundColor: a.bg }]}
                    onPress={() => {
                      if (a.isQueue) { setShowQueue(true); return; }
                      if (a.route) router.push(a.route as any);
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.actionIconBg, { backgroundColor: `${a.color}22` }]}>
                      {a.lib === 'MaterialCommunity'
                        ? <MaterialCommunityIcons name={a.icon as any} size={26} color={a.color} />
                        : <Ionicons name={a.icon as any} size={26} color={a.color} />}
                    </View>
                    <Text style={[styles.actionLabel, { color: a.color }]}>{a.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Begin Triage CTA */}
            <View style={styles.ctaSection}>
              <TouchableOpacity
                testID="begin-triage-btn"
                style={styles.ctaBtn}
                onPress={() => router.push('/triage/assessment')}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="clipboard-plus" size={22} color={C.white} style={{ marginRight: 10 }} />
                <Text style={styles.ctaBtnText}>Begin Patient Triage</Text>
              </TouchableOpacity>
            </View>

            {/* Recent Activity */}
            <View style={[styles.section, { paddingBottom: 30 }]}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              {activity.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons name="time-outline" size={36} color={C.textSec} />
                  <Text style={styles.emptyText}>No recent triage activity</Text>
                </View>
              ) : (
                activity.map((p, i) => (
                  <View key={p.id || i} testID={`activity-item-${i}`} style={styles.activityCard}>
                    <View style={[styles.activityDot, { backgroundColor: p.zone === 'RED' ? C.red : p.zone === 'YELLOW' ? C.yellow : C.green }]} />
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityName}>{p.patient_name}</Text>
                      <Text style={styles.activityComplaint} numberOfLines={1}>{p.chief_complaint}</Text>
                    </View>
                    <View style={styles.activityRight}>
                      <ZoneBadge zone={p.zone} />
                      <Text style={styles.activityTime}>{timeAgo(p.assessed_at)}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Patient Queue Modal */}
      <Modal
        visible={showQueue}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowQueue(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Recently Triaged Patients</Text>
            <TouchableOpacity testID="close-queue-btn" onPress={() => setShowQueue(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={C.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.readOnlyBanner}>
            <Ionicons name="eye" size={14} color={C.primary} style={{ marginRight: 6 }} />
            <Text style={styles.readOnlyText}>Read-only view — Triage records only</Text>
          </View>
          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {activity.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="people-outline" size={36} color={C.textSec} />
                <Text style={styles.emptyText}>No triaged patients yet</Text>
              </View>
            ) : (
              activity.map((p, i) => (
                <View key={p.id || i} testID={`queue-item-${i}`} style={styles.queueCard}>
                  <View style={[styles.queueZoneDot, {
                    backgroundColor: p.zone === 'RED' ? C.red : p.zone === 'YELLOW' ? C.yellow : C.green
                  }]} />
                  <View style={styles.queueInfo}>
                    <Text style={styles.queueName}>{p.patient_name}</Text>
                    <Text style={styles.queueMeta}>{p.age}y · {p.gender} · ID: {p.patient_id}</Text>
                    <Text style={styles.queueComplaint} numberOfLines={1}>{p.chief_complaint}</Text>
                  </View>
                  <View style={styles.queueRight}>
                    <View style={[styles.queueZoneBadge, {
                      backgroundColor: p.zone === 'RED' ? C.redBg : p.zone === 'YELLOW' ? C.yellowBg : C.greenBg
                    }]}>
                      <Text style={[styles.queueZoneText, {
                        color: p.zone === 'RED' ? C.red : p.zone === 'YELLOW' ? C.yellow : C.green
                      }]}>{p.zone_label}</Text>
                    </View>
                    <Text style={styles.queueStatus}>
                      {p.status === 'sent_to_emergency' ? '→ Emergency' : '⏳ Waiting'}
                    </Text>
                  </View>
                </View>
              ))
            )}
            <View style={{ height: 20 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const CARD_W = (width - 48) / 2;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 30, height: 30, borderRadius: 15, marginRight: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.text },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 1, right: 1, backgroundColor: C.red, borderRadius: 7, width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 8, color: C.white, fontWeight: '700' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 12, fontWeight: '700', color: C.white },
  scroll: { flex: 1 },
  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: C.text, marginBottom: 12 },
  zoneRow: { flexDirection: 'row', gap: 10 },
  zoneCard: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4 },
  zoneCount: { fontSize: 28, fontWeight: '800' },
  zoneLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  zoneSub: { fontSize: 10, opacity: 0.8 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: CARD_W, borderRadius: 16, padding: 16, alignItems: 'center', gap: 10, minHeight: 110 },
  actionIconBg: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  ctaSection: { paddingHorizontal: 16, marginTop: 8 },
  ctaBtn: { backgroundColor: C.primary, borderRadius: 14, height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  ctaBtnText: { fontSize: 17, fontWeight: '800', color: C.white },
  emptyCard: { backgroundColor: C.white, borderRadius: 14, padding: 30, alignItems: 'center', gap: 10 },
  emptyText: { fontSize: 14, color: C.textSec },
  activityCard: { backgroundColor: C.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  activityDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  activityInfo: { flex: 1 },
  activityName: { fontSize: 14, fontWeight: '700', color: C.text },
  activityComplaint: { fontSize: 12, color: C.textSec, marginTop: 2 },
  activityRight: { alignItems: 'flex-end', gap: 4 },
  zoneBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  zoneBadgeText: { fontSize: 11, fontWeight: '700' },
  activityTime: { fontSize: 11, color: C.textSec },
  // Modal styles
  modalSafe: { flex: 1, backgroundColor: C.white },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  readOnlyBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.blueBg, marginHorizontal: 16, marginTop: 12, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  readOnlyText: { fontSize: 12, color: C.primary, fontWeight: '600' },
  modalScroll: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  queueCard: { backgroundColor: '#FAFAFA', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  queueZoneDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12, flexShrink: 0 },
  queueInfo: { flex: 1 },
  queueName: { fontSize: 14, fontWeight: '700', color: C.text },
  queueMeta: { fontSize: 11, color: C.textSec, marginTop: 2 },
  queueComplaint: { fontSize: 12, color: C.textSec, marginTop: 3 },
  queueRight: { alignItems: 'flex-end', gap: 4, flexShrink: 0, marginLeft: 8 },
  queueZoneBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  queueZoneText: { fontSize: 11, fontWeight: '700' },
  queueStatus: { fontSize: 10, color: C.textSec },
});
