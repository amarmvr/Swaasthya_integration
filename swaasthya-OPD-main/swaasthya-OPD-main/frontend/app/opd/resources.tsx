import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../src/constants/theme';

const RESOURCES = [
  {
    id: 'guidelines',
    title: 'Clinical Guidelines',
    description: 'Standard treatment protocols and clinical guidelines',
    icon: 'book-outline',
    items: [
      'OPD Consultation Protocol',
      'Prescription Guidelines',
      'Referral Criteria',
      'Emergency Escalation Protocol',
    ],
  },
  {
    id: 'forms',
    title: 'Forms & Templates',
    description: 'Commonly used medical forms and templates',
    icon: 'document-text-outline',
    items: [
      'Patient Registration Form',
      'Consent Form',
      'Referral Letter Template',
      'Discharge Summary Template',
    ],
  },
  {
    id: 'contacts',
    title: 'Important Contacts',
    description: 'Emergency contacts and department numbers',
    icon: 'call-outline',
    items: [
      'Emergency: 108',
      'Pharmacy: Ext. 201',
      'Laboratory: Ext. 202',
      'Radiology: Ext. 203',
    ],
  },
  {
    id: 'education',
    title: 'Patient Education',
    description: 'Patient education materials and pamphlets',
    icon: 'school-outline',
    items: [
      'Diabetes Management',
      'Hypertension Care',
      'Post-operative Care',
      'Medication Adherence',
    ],
  },
];

const QUICK_REFERENCES = [
  { id: 'drug', title: 'Drug Interactions', icon: 'medical', color: COLORS.error },
  { id: 'dosage', title: 'Dosage Calculator', icon: 'calculator', color: COLORS.primaryBlue },
  { id: 'icd', title: 'ICD-10 Codes', icon: 'code-slash', color: COLORS.success },
  { id: 'lab', title: 'Lab Values', icon: 'flask', color: COLORS.warning },
];

export default function ResourcesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Resources</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Quick References */}
        <Text style={styles.sectionTitle}>Quick References</Text>
        <View style={styles.quickGrid}>
          {QUICK_REFERENCES.map((ref) => (
            <TouchableOpacity key={ref.id} style={styles.quickCard} activeOpacity={0.7}>
              <View style={[styles.quickIcon, { backgroundColor: `${ref.color}15` }]}>
                <Ionicons name={ref.icon as any} size={24} color={ref.color} />
              </View>
              <Text style={styles.quickTitle}>{ref.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Resource Categories */}
        <Text style={styles.sectionTitle}>Resources</Text>
        {RESOURCES.map((resource) => (
          <View key={resource.id} style={styles.resourceCard}>
            <View style={styles.resourceHeader}>
              <View style={styles.resourceIcon}>
                <Ionicons name={resource.icon as any} size={24} color={COLORS.primaryBlue} />
              </View>
              <View style={styles.resourceInfo}>
                <Text style={styles.resourceTitle}>{resource.title}</Text>
                <Text style={styles.resourceDescription}>{resource.description}</Text>
              </View>
            </View>
            <View style={styles.resourceItems}>
              {resource.items.map((item, index) => (
                <TouchableOpacity key={index} style={styles.resourceItem} activeOpacity={0.7}>
                  <Ionicons name="document" size={16} color={COLORS.gray400} />
                  <Text style={styles.resourceItemText}>{item}</Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.gray400} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Help Section */}
        <View style={styles.helpCard}>
          <View style={styles.helpIcon}>
            <Ionicons name="help-circle" size={32} color={COLORS.primaryBlue} />
          </View>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpDescription}>
            Contact IT Support for technical assistance or the Admin Office for operational queries.
          </Text>
          <View style={styles.helpButtons}>
            <TouchableOpacity style={styles.helpButton}>
              <Ionicons name="call" size={18} color={COLORS.primaryBlue} />
              <Text style={styles.helpButtonText}>Call Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.helpButton, styles.helpButtonSecondary]}>
              <Ionicons name="chatbubble" size={18} color={COLORS.white} />
              <Text style={[styles.helpButtonText, { color: COLORS.white }]}>Live Chat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  backButton: {
    padding: SPACING.sm,
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  quickCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  quickTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  resourceCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  resourceIcon: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.opdBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resourceInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  resourceTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  resourceDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  resourceItems: {
    padding: SPACING.sm,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  resourceItemText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  helpCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.sm,
  },
  helpIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.opdBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  helpTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  helpDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  helpButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.opdBlue,
    gap: SPACING.xs,
  },
  helpButtonSecondary: {
    backgroundColor: COLORS.primaryBlue,
  },
  helpButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primaryBlue,
  },
});
