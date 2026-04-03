import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { useIPDStore } from '../src/store/ipdStore';
import { WardReport } from '../src/constants/data';

const REPORT_TYPES = ['Lab', 'Imaging', 'Document'] as const;

export default function WardReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { wardReports, addWardReport, patients } = useIPDStore();
  const [activeFilter, setActiveFilter] = useState<'All' | 'Lab' | 'Imaging' | 'Document'>('All');
  const [showModal, setShowModal] = useState(false);
  const [reportForm, setReportForm] = useState({
    type: 'Lab' as WardReport['type'],
    name: '',
    patientId: '',
    patientName: '',
  });

  const filteredReports = activeFilter === 'All' 
    ? wardReports 
    : wardReports.filter(r => r.type === activeFilter);

  const handleAddReport = () => {
    if (!reportForm.name) {
      Alert.alert('Error', 'Please enter report name');
      return;
    }
    addWardReport({
      type: reportForm.type,
      name: reportForm.name,
      patientId: reportForm.patientId,
      patientName: reportForm.patientName,
      status: 'Completed',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setReportForm({ type: 'Lab', name: '', patientId: '', patientName: '' });
  };

  const getTypeIcon = (type: WardReport['type']) => {
    switch (type) {
      case 'Lab': return 'flask';
      case 'Imaging': return 'scan';
      case 'Document': return 'document-text';
      default: return 'document';
    }
  };

  const getTypeColor = (type: WardReport['type']) => {
    switch (type) {
      case 'Lab': return '#7B1FA2';
      case 'Imaging': return '#0097A7';
      case 'Document': return '#F57C00';
      default: return COLORS.primary;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header title="Ward Reports" showBack showNotification={false} showProfile={false} />

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['All', 'Lab', 'Imaging', 'Document'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterTab, activeFilter === filter && styles.filterTabActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <TouchableOpacity key={report.id} style={[styles.reportCard, SHADOWS.sm]}>
              <View style={[styles.reportIcon, { backgroundColor: `${getTypeColor(report.type)}15` }]}>
                <Ionicons name={getTypeIcon(report.type) as any} size={24} color={getTypeColor(report.type)} />
              </View>
              <View style={styles.reportContent}>
                <Text style={styles.reportName}>{report.name}</Text>
                <Text style={styles.reportPatient}>
                  {report.patientName ? `Patient: ${report.patientName}` : 'General'}
                </Text>
                <View style={styles.reportMeta}>
                  <Text style={styles.reportDate}>{report.date}</Text>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: report.status === 'Completed' ? '#E8F5E9' : '#FFF3E0' }
                  ]}>
                    <Text style={[
                      styles.statusText,
                      { color: report.status === 'Completed' ? COLORS.success : '#F57C00' }
                    ]}>
                      {report.status}
                    </Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={64} color={COLORS.lightGray} />
            <Text style={styles.emptyTitle}>No Reports</Text>
            <Text style={styles.emptyText}>No {activeFilter.toLowerCase()} reports found</Text>
          </View>
        )}
      </ScrollView>

      {/* Add Report FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + SPACING.md }]}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>

      {/* Camera Button */}
      <TouchableOpacity
        style={[styles.cameraFab, { bottom: insets.bottom + SPACING.md }]}
        onPress={() => Alert.alert('Camera', 'Camera capture for document upload')}
      >
        <Ionicons name="camera" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* Add Report Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + SPACING.md }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Report</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.darkGray} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Report Type</Text>
              <View style={styles.typeSelector}>
                {REPORT_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      reportForm.type === type && styles.typeOptionActive,
                      { borderColor: getTypeColor(type) }
                    ]}
                    onPress={() => setReportForm({ ...reportForm, type })}
                  >
                    <Ionicons
                      name={getTypeIcon(type) as any}
                      size={20}
                      color={reportForm.type === type ? getTypeColor(type) : COLORS.gray}
                    />
                    <Text style={[
                      styles.typeOptionText,
                      reportForm.type === type && { color: getTypeColor(type) }
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Report Name</Text>
              <TextInput
                style={styles.input}
                value={reportForm.name}
                onChangeText={(text) => setReportForm({ ...reportForm, name: text })}
                placeholder="e.g., Complete Blood Count"
              />

              <Text style={styles.inputLabel}>Patient (Optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.patientList}>
                <TouchableOpacity
                  style={[
                    styles.patientChip,
                    !reportForm.patientId && styles.patientChipActive
                  ]}
                  onPress={() => setReportForm({ ...reportForm, patientId: '', patientName: '' })}
                >
                  <Text style={[
                    styles.patientChipText,
                    !reportForm.patientId && styles.patientChipTextActive
                  ]}>
                    General
                  </Text>
                </TouchableOpacity>
                {patients.map((patient) => (
                  <TouchableOpacity
                    key={patient.id}
                    style={[
                      styles.patientChip,
                      reportForm.patientId === patient.id && styles.patientChipActive
                    ]}
                    onPress={() => setReportForm({ 
                      ...reportForm, 
                      patientId: patient.id, 
                      patientName: patient.name 
                    })}
                  >
                    <Text style={[
                      styles.patientChipText,
                      reportForm.patientId === patient.id && styles.patientChipTextActive
                    ]}>
                      {patient.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TouchableOpacity style={styles.primaryButton} onPress={handleAddReport}>
                <Text style={styles.primaryButtonText}>Add Report</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
  },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  reportIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  reportContent: {
    flex: 1,
  },
  reportName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  reportPatient: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginTop: 2,
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  reportDate: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginRight: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.gray,
    marginTop: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  fab: {
    position: 'absolute',
    right: SPACING.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  cameraFab: {
    position: 'absolute',
    right: SPACING.md + 64,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  modalTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  inputLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    fontSize: FONT_SIZE.md,
    color: COLORS.darkGray,
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    marginHorizontal: SPACING.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeOptionActive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
  },
  typeOptionText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginLeft: SPACING.xs,
  },
  patientList: {
    marginBottom: SPACING.sm,
  },
  patientChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.background,
    marginRight: SPACING.sm,
  },
  patientChipActive: {
    backgroundColor: COLORS.primary,
  },
  patientChipText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
  },
  patientChipTextActive: {
    color: COLORS.white,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
});
