import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, StatusBar, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const COLORS = {
  primary: '#2F6EDB', secondary: '#5A9CFF', bg: '#F4F7FB',
  red: '#E74C3C', yellow: '#F5A623', green: '#2ECC71',
  white: '#FFFFFF', text: '#111827', textSec: '#6B7280',
  redBg: '#FDE8E8', yellowBg: '#FEF3C7', greenBg: '#DCFCE7', blueBg: '#DBEAFE',
};

const statsData = [
  { label: "Today's Patients", value: 42, icon: 'people', color: COLORS.primary, bg: COLORS.blueBg, lib: 'Ionicons' },
  { label: 'Emergency Cases', value: 3, icon: 'warning', color: COLORS.red, bg: COLORS.redBg, lib: 'Ionicons' },
  { label: 'Beds Available', value: 18, icon: 'bed', color: COLORS.green, bg: COLORS.greenBg, lib: 'MaterialCommunity' },
];

const modules = [
  { id: 'opd', label: 'OPD', icon: 'stethoscope', color: COLORS.primary, bg: '#EBF2FF', lib: 'FontAwesome5' },
  { id: 'ipd', label: 'IPD', icon: 'bed', color: COLORS.green, bg: '#E8FAF0', lib: 'MaterialCommunity' },
  { id: 'triage', label: 'Triage', icon: 'heart-pulse', color: COLORS.yellow, bg: '#FFF8EC', lib: 'MaterialCommunity', route: '/triage' },
  { id: 'emergency', label: 'Emergency', icon: 'ambulance', color: COLORS.red, bg: '#FFEAEA', lib: 'MaterialCommunity' },
  { id: 'ot', label: 'OT', icon: 'medical-bag', color: '#9B59B6', bg: '#F5EEFF', lib: 'MaterialCommunity' },
];

function renderModuleIcon(mod: typeof modules[0], size = 32) {
  if (mod.lib === 'FontAwesome5') return <FontAwesome5 name={mod.icon} size={size} color={mod.color} />;
  if (mod.lib === 'MaterialCommunity') return <MaterialCommunityIcons name={mod.icon as any} size={size} color={mod.color} />;
  return <Ionicons name={mod.icon as any} size={size} color={mod.color} />;
}

export default function HomeScreen() {
  const router = useRouter();
  const [time, setTime] = useState('');

  useEffect(() => {
    const now = new Date();
    const h = now.getHours();
    setTime(h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening');
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoWrap}>
              <Image source={require('../assets/images/yantram-logo.png')} style={styles.logo} />
              <Text style={styles.appName}>Swaasthya</Text>
            </View>
            <Text style={styles.greeting}>{time},</Text>
            <Text style={styles.doctorName}>Dr. Nikita!</Text>
            <Text style={styles.specialty}>Cardiology — Senior Cardiologist</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity testID="notifications-btn" style={styles.iconBtn}>
              <Ionicons name="notifications" size={22} color={COLORS.textSec} />
              <View style={styles.badge}><Text style={styles.badgeText}>3</Text></View>
            </TouchableOpacity>
            <View style={styles.avatar}><Text style={styles.avatarText}>NK</Text></View>
          </View>
        </View>

        {/* Stats Cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 4 }}>
          {statsData.map((s, i) => (
            <View key={i} style={[styles.statCard, { marginRight: i < statsData.length - 1 ? 12 : 0 }]}>
              <View style={[styles.statIcon, { backgroundColor: s.bg }]}>
                {s.lib === 'Ionicons' && <Ionicons name={s.icon as any} size={20} color={s.color} />}
                {s.lib === 'MaterialCommunity' && <MaterialCommunityIcons name={s.icon as any} size={20} color={s.color} />}
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Modules */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modules</Text>
          <View style={styles.moduleGrid}>
            {modules.map((mod) => (
              <TouchableOpacity
                key={mod.id}
                testID={`module-${mod.id}`}
                style={[styles.moduleCard, { backgroundColor: mod.bg }]}
                onPress={() => mod.route && router.push(mod.route as any)}
                activeOpacity={0.75}
              >
                <View style={[styles.moduleIconBg, { backgroundColor: `${mod.color}22` }]}>
                  {renderModuleIcon(mod)}
                </View>
                <Text style={[styles.moduleLabel, { color: mod.color }]}>{mod.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_W = (width - 48) / 2;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, backgroundColor: COLORS.white, marginBottom: 16 },
  headerLeft: { flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  logoWrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  logo: { width: 32, height: 32, borderRadius: 16, marginRight: 8 },
  appName: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  greeting: { fontSize: 14, color: COLORS.textSec, marginBottom: 2 },
  doctorName: { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: 2 },
  specialty: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 2, right: 2, backgroundColor: COLORS.red, borderRadius: 8, width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 9, color: COLORS.white, fontWeight: '700' },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  statsScroll: { marginBottom: 8 },
  statCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 14, width: 150, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  statIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: 2 },
  statLabel: { fontSize: 12, color: COLORS.textSec },
  section: { paddingHorizontal: 16, paddingBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 14, marginTop: 8 },
  moduleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  moduleCard: { width: CARD_W, borderRadius: 20, padding: 20, alignItems: 'center', justifyContent: 'center', minHeight: 130, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  moduleIconBg: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  moduleLabel: { fontSize: 15, fontWeight: '700' },
});
