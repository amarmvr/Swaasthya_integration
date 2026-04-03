import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { useIPDStore } from '../src/store/ipdStore';
import { format, parseISO } from 'date-fns';

export default function AlertsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { alerts, dismissAlert, patients } = useIPDStore();

  const activeAlerts = alerts.filter((a) => !a.dismissed);
  const dismissedAlerts = alerts.filter((a) => a.dismissed);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'vital_abnormal':
        return 'pulse';
      case 'device_disconnect':
        return 'wifi-outline';
      case 'critical_status':
        return 'warning';
      default:
        return 'alert-circle';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'vital_abnormal':
        return '#F57C00';
      case 'device_disconnect':
        return COLORS.gray;
      case 'critical_status':
        return COLORS.critical;
      default:
        return COLORS.warning;
    }
  };

  const handleDismiss = (alertId: string) => {
    dismissAlert(alertId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleAlertPress = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    if (patient) {
      router.push(`/patient/${patientId}`);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header title="Alerts" showBack showNotification={false} showProfile={false} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {activeAlerts.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Active Alerts ({activeAlerts.length})</Text>
            {activeAlerts.map((alert) => (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertCard, SHADOWS.md]}
                onPress={() => handleAlertPress(alert.patientId)}
                activeOpacity={0.7}
              >
                <View style={[styles.alertIcon, { backgroundColor: `${getAlertColor(alert.type)}20` }]}>
                  <Ionicons name={getAlertIcon(alert.type) as any} size={24} color={getAlertColor(alert.type)} />
                </View>
                <View style={styles.alertContent}>
                  <Text style={styles.alertPatient}>{alert.patientName}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                  <Text style={styles.alertTime}>
                    {format(parseISO(alert.timestamp), 'MMM d, HH:mm')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.dismissButton}
                  onPress={() => handleDismiss(alert.id)}
                >
                  <Ionicons name="close-circle" size={24} color={COLORS.gray} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </>
        )}

        {activeAlerts.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
            <Text style={styles.emptyTitle}>All Clear!</Text>
            <Text style={styles.emptyText}>No active alerts at this time</Text>
          </View>
        )}

        {dismissedAlerts.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>
              Dismissed ({dismissedAlerts.length})
            </Text>
            {dismissedAlerts.slice(0, 5).map((alert) => (
              <View key={alert.id} style={[styles.alertCard, styles.dismissedCard, SHADOWS.sm]}>
                <View style={[styles.alertIcon, { backgroundColor: COLORS.lightGray }]}>
                  <Ionicons name={getAlertIcon(alert.type) as any} size={24} color={COLORS.gray} />
                </View>
                <View style={styles.alertContent}>
                  <Text style={[styles.alertPatient, { color: COLORS.gray }]}>{alert.patientName}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                  <Text style={styles.alertTime}>
                    {format(parseISO(alert.timestamp), 'MMM d, HH:mm')}
                  </Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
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
  content: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.darkGray,
    marginBottom: SPACING.md,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  dismissedCard: {
    opacity: 0.6,
  },
  alertIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  alertContent: {
    flex: 1,
  },
  alertPatient: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  alertMessage: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginTop: 2,
  },
  alertTime: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  dismissButton: {
    padding: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
    color: COLORS.success,
    marginTop: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.gray,
    marginTop: SPACING.sm,
  },
});
