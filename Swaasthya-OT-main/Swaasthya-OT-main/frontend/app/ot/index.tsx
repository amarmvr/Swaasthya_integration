import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  SafeAreaView, Modal, TextInput, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography, Shadows } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';
import { doctorProfile, todaySurgery } from '../../src/data/mockData';

export default function OTDashboard() {
  const router = useRouter();
  const { emergencyPatients, electivePatients, proposedSurgeries, acceptSurgery, rejectSurgery, selectPatient } = useOT();
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectId, setRejectId] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const handleReject = (id: string) => {
    setRejectId(id);
    setRejectReason('');
    setRejectModal(true);
  };

  const submitReject = () => {
    if (!rejectReason.trim()) {
      Alert.alert('Required', 'Please enter a reason for rejection.');
      return;
    }
    rejectSurgery(rejectId, rejectReason);
    setRejectModal(false);
  };

  const pendingProposed = proposedSurgeries.filter(s => s.status === 'pending');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="ot-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Image
            source={require('../../assets/images/yantram-logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }} />
          <TouchableOpacity testID="ot-notifications-btn" style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        {/* Greeting Card */}
        <View style={styles.greetingCard}>
          <View style={styles.greetingLeft}>
            <Text style={styles.greetingText}>{greeting},</Text>
            <Text style={styles.doctorName}>{doctorProfile.name}</Text>
            <Text style={styles.specialty}>{doctorProfile.specialty}</Text>
          </View>
          <View style={styles.avatarContainer}>
            <Ionicons name="person-circle" size={56} color={Colors.primary} />
          </View>
        </View>

        {/* Today's Surgery Card */}
        <View style={styles.todayCard}>
          <View style={styles.todayHeader}>
            <MaterialCommunityIcons name="calendar-clock" size={20} color={Colors.primary} />
            <Text style={styles.todayTitle}>Today's Surgery</Text>
          </View>
          <View style={styles.todayContent}>
            <View style={styles.todayRow}>
              <Ionicons name="person" size={16} color={Colors.text.secondary} />
              <Text style={styles.todayText}>{todaySurgery.patientName}</Text>
            </View>
            <View style={styles.todayRow}>
              <MaterialCommunityIcons name="medical-bag" size={16} color={Colors.text.secondary} />
              <Text style={styles.todayText}>{todaySurgery.surgeryType}</Text>
            </View>
            <View style={styles.todayRow}>
              <Ionicons name="calendar" size={16} color={Colors.text.secondary} />
              <Text style={styles.todayText}>{todaySurgery.date}</Text>
            </View>
            <View style={styles.todayRow}>
              <Ionicons name="time" size={16} color={Colors.text.secondary} />
              <Text style={styles.todayText}>{todaySurgery.time}</Text>
            </View>
          </View>
        </View>

        {/* Quick Access Tiles */}
        <View style={styles.tilesRow}>
          <TouchableOpacity
            testID="emergency-list-tile"
            style={[styles.tile, styles.emergencyTile]}
            onPress={() => router.push('/ot/emergency')}
            activeOpacity={0.8}
          >
            <View style={styles.tileBadge}>
              <Text style={styles.tileBadgeText}>{emergencyPatients.length}</Text>
            </View>
            <Ionicons name="alert-circle" size={32} color={Colors.status.emergency} />
            <Text style={styles.tileLabel}>Emergency{'\n'}Patient List</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.status.emergency} />
          </TouchableOpacity>

          <TouchableOpacity
            testID="elective-list-tile"
            style={[styles.tile, styles.electiveTile]}
            onPress={() => router.push('/ot/elective')}
            activeOpacity={0.8}
          >
            <View style={[styles.tileBadge, { backgroundColor: Colors.primary }]}>
              <Text style={styles.tileBadgeText}>{electivePatients.length}</Text>
            </View>
            <Ionicons name="calendar" size={32} color={Colors.primary} />
            <Text style={[styles.tileLabel, { color: Colors.primary }]}>Elective{'\n'}Patient List</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Proposed Surgery Alerts */}
        {pendingProposed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Proposed Surgery Alerts</Text>
              <Text style={styles.seeAll}>See all</Text>
            </View>
            {pendingProposed.map((surgery) => (
              <View key={surgery.id} testID={`proposed-surgery-${surgery.id}`} style={styles.alertCard}>
                <View style={styles.alertInfo}>
                  <View style={styles.alertAvatar}>
                    <Ionicons name="person" size={20} color={Colors.primary} />
                  </View>
                  <View style={styles.alertDetails}>
                    <Text style={styles.alertName}>{surgery.patientName}</Text>
                    <Text style={styles.alertMeta}>
                      {surgery.proposedDate} • {surgery.proposedTime}
                    </Text>
                    <Text style={styles.alertType}>{surgery.surgeryType}</Text>
                  </View>
                </View>
                <View style={styles.alertActions}>
                  <TouchableOpacity
                    testID={`accept-surgery-${surgery.id}`}
                    style={styles.acceptBtn}
                    onPress={() => acceptSurgery(surgery.id)}
                  >
                    <Text style={styles.acceptText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID={`reject-surgery-${surgery.id}`}
                    style={styles.rejectBtn}
                    onPress={() => handleReject(surgery.id)}
                  >
                    <Text style={styles.rejectText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

      {/* Reject Modal */}
      <Modal visible={rejectModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reason for Rejection</Text>
            <TextInput
              testID="reject-reason-input"
              style={styles.modalInput}
              placeholder="Write a reason for rejection..."
              placeholderTextColor={Colors.text.tertiary}
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                testID="reject-cancel-btn"
                style={styles.modalCancel}
                onPress={() => setRejectModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="reject-submit-btn"
                style={styles.modalSubmit}
                onPress={submitReject}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, paddingHorizontal: Spacing.m },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 36, height: 36, borderRadius: 6, marginLeft: Spacing.xs },
  notifBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  notifDot: {
    position: 'absolute', top: 10, right: 10, width: 8, height: 8,
    borderRadius: 4, backgroundColor: Colors.status.emergency,
  },
  greetingCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.l,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.m,
    ...Shadows.card,
  },
  greetingLeft: { flex: 1 },
  greetingText: { ...Typography.caption, color: Colors.text.secondary },
  doctorName: { ...Typography.h2, color: Colors.text.primary, marginTop: 2 },
  specialty: { ...Typography.caption, color: Colors.primary, marginTop: 2 },
  avatarContainer: { marginLeft: Spacing.m },
  todayCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadows.card,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
    gap: Spacing.s,
  },
  todayTitle: { ...Typography.bodyBold, color: Colors.primary },
  todayContent: { gap: Spacing.xs + 2 },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  todayText: { ...Typography.caption, color: Colors.text.secondary },
  tilesRow: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginBottom: Spacing.l,
  },
  tile: {
    flex: 1,
    borderRadius: Radius.xl,
    padding: Spacing.m,
    alignItems: 'center',
    ...Shadows.card,
    minHeight: 140,
    justifyContent: 'center',
    gap: Spacing.s,
  },
  emergencyTile: { backgroundColor: Colors.status.emergencyBg },
  electiveTile: { backgroundColor: Colors.status.infoBg },
  tileBadge: {
    position: 'absolute',
    top: Spacing.s,
    right: Spacing.s,
    backgroundColor: Colors.status.emergency,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBadgeText: { ...Typography.small, color: Colors.text.inverse, fontWeight: '700' },
  tileLabel: { ...Typography.bodyBold, color: Colors.status.emergency, textAlign: 'center' },
  section: { marginBottom: Spacing.l },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionTitle: { ...Typography.h3, color: Colors.text.primary },
  seeAll: { ...Typography.caption, color: Colors.primary },
  alertCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadows.card,
  },
  alertInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  alertAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.status.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertDetails: { flex: 1, marginLeft: Spacing.s },
  alertName: { ...Typography.bodyBold, color: Colors.text.primary },
  alertMeta: { ...Typography.small, color: Colors.text.secondary },
  alertType: { ...Typography.caption, color: Colors.primary, marginTop: 2 },
  alertActions: { flexDirection: 'row', gap: Spacing.s },
  acceptBtn: {
    flex: 1,
    backgroundColor: Colors.status.success,
    borderRadius: Radius.m,
    paddingVertical: Spacing.s + 2,
    alignItems: 'center',
  },
  acceptText: { ...Typography.bodyBold, color: Colors.text.inverse, fontSize: 14 },
  rejectBtn: {
    flex: 1,
    backgroundColor: Colors.status.emergencyBg,
    borderRadius: Radius.m,
    paddingVertical: Spacing.s + 2,
    alignItems: 'center',
  },
  rejectText: { ...Typography.bodyBold, color: Colors.status.emergency, fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.l,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.l,
    width: '100%',
  },
  modalTitle: { ...Typography.h3, color: Colors.text.primary, marginBottom: Spacing.m },
  modalInput: {
    backgroundColor: '#F9F9F9',
    borderRadius: Radius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    height: 120,
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: Spacing.m,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.m },
  modalCancel: {
    flex: 1,
    borderRadius: Radius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.s + 4,
    alignItems: 'center',
  },
  modalCancelText: { ...Typography.bodyBold, color: Colors.text.secondary },
  modalSubmit: {
    flex: 1,
    backgroundColor: Colors.status.emergency,
    borderRadius: Radius.m,
    paddingVertical: Spacing.s + 4,
    alignItems: 'center',
  },
  modalSubmitText: { ...Typography.bodyBold, color: Colors.text.inverse },
});
