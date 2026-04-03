import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';
import { DEPARTMENTS, DOCTORS } from '../../src/constants/data';

interface SelectFieldProps {
  label: string;
  value: string;
  options: string[];
  onSelect: (value: string) => void;
  placeholder?: string;
}

const SelectField: React.FC<SelectFieldProps> = ({ label, value, options, onSelect, placeholder }) => {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.selectField}
        onPress={() => setShowOptions(!showOptions)}
      >
        <Text style={[styles.selectText, !value && styles.placeholderText]}>
          {value || placeholder || `Select ${label}`}
        </Text>
        <Ionicons name={showOptions ? 'chevron-up' : 'chevron-down'} size={20} color={COLORS.gray400} />
      </TouchableOpacity>
      {showOptions && (
        <View style={styles.optionsContainer}>
          <ScrollView style={styles.optionsList} nestedScrollEnabled>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.optionItem,
                  value === option && styles.optionItemSelected,
                ]}
                onPress={() => {
                  onSelect(option);
                  setShowOptions(false);
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    value === option && styles.optionTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

export default function AddPatientScreen() {
  const router = useRouter();
  const { createPatient } = useStore();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    phone: '',
    chief_complaint: '',
    department: '',
    doctor: '',
    visit_type: 'New',
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Patient name is required');
      return false;
    }
    if (!formData.age || isNaN(Number(formData.age)) || Number(formData.age) <= 0) {
      Alert.alert('Error', 'Valid age is required');
      return false;
    }
    if (!formData.gender) {
      Alert.alert('Error', 'Gender is required');
      return false;
    }
    if (!formData.phone.trim()) {
      Alert.alert('Error', 'Phone number is required');
      return false;
    }
    if (!formData.chief_complaint.trim()) {
      Alert.alert('Error', 'Chief complaint is required');
      return false;
    }
    if (!formData.department) {
      Alert.alert('Error', 'Department is required');
      return false;
    }
    if (!formData.doctor) {
      Alert.alert('Error', 'Doctor is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await createPatient({
        name: formData.name.trim(),
        age: Number(formData.age),
        gender: formData.gender,
        phone: formData.phone.trim(),
        chief_complaint: formData.chief_complaint.trim(),
        department: formData.department,
        doctor: formData.doctor,
        visit_type: formData.visit_type,
      });
      Alert.alert('Success', 'Patient added successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add patient. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={COLORS.gray700} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Patient</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            {/* Patient Name */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Patient Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter patient name"
                placeholderTextColor={COLORS.gray400}
                value={formData.name}
                onChangeText={(text) => updateField('name', text)}
              />
            </View>

            {/* Age and Gender Row */}
            <View style={styles.row}>
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Age *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Age"
                  placeholderTextColor={COLORS.gray400}
                  keyboardType="numeric"
                  value={formData.age}
                  onChangeText={(text) => updateField('age', text)}
                />
              </View>
              <View style={{ width: SPACING.md }} />
              <View style={[styles.fieldContainer, { flex: 1.5 }]}>
                <Text style={styles.fieldLabel}>Gender *</Text>
                <View style={styles.genderContainer}>
                  {['Male', 'Female', 'Other'].map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[
                        styles.genderOption,
                        formData.gender === g && styles.genderOptionSelected,
                      ]}
                      onPress={() => updateField('gender', g)}
                    >
                      <Text
                        style={[
                          styles.genderText,
                          formData.gender === g && styles.genderTextSelected,
                        ]}
                      >
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Phone Number */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Phone Number *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter phone number"
                placeholderTextColor={COLORS.gray400}
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(text) => updateField('phone', text)}
              />
            </View>

            {/* Chief Complaint */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Chief Complaint *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Describe the main complaint"
                placeholderTextColor={COLORS.gray400}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={formData.chief_complaint}
                onChangeText={(text) => updateField('chief_complaint', text)}
              />
            </View>

            {/* Department */}
            <SelectField
              label="Department *"
              value={formData.department}
              options={DEPARTMENTS}
              onSelect={(value) => updateField('department', value)}
            />

            {/* Doctor */}
            <SelectField
              label="Doctor *"
              value={formData.doctor}
              options={DOCTORS}
              onSelect={(value) => updateField('doctor', value)}
            />

            {/* Visit Type */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Visit Type</Text>
              <View style={styles.visitTypeContainer}>
                {['New', 'Follow-up'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.visitTypeOption,
                      formData.visit_type === type && styles.visitTypeOptionSelected,
                    ]}
                    onPress={() => updateField('visit_type', type)}
                  >
                    <Ionicons
                      name={formData.visit_type === type ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={formData.visit_type === type ? COLORS.primaryBlue : COLORS.gray400}
                    />
                    <Text
                      style={[
                        styles.visitTypeText,
                        formData.visit_type === type && styles.visitTypeTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <Text style={styles.submitButtonText}>Adding...</Text>
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color={COLORS.white} />
                <Text style={styles.submitButtonText}>Add to Queue</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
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
  },
  form: {
    padding: SPACING.lg,
  },
  fieldContainer: {
    marginBottom: SPACING.lg,
  },
  fieldLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  textArea: {
    minHeight: 80,
    paddingTop: SPACING.md,
  },
  row: {
    flexDirection: 'row',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  genderOption: {
    flex: 1,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  genderOptionSelected: {
    backgroundColor: COLORS.opdBlue,
    borderColor: COLORS.primaryBlue,
  },
  genderText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  genderTextSelected: {
    color: COLORS.primaryBlue,
  },
  selectField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  selectText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  placeholderText: {
    color: COLORS.gray400,
  },
  optionsContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginTop: SPACING.xs,
    maxHeight: 200,
    ...SHADOWS.md,
  },
  optionsList: {
    maxHeight: 200,
  },
  optionItem: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  optionItemSelected: {
    backgroundColor: COLORS.opdBlue,
  },
  optionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  optionTextSelected: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  visitTypeContainer: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  visitTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  visitTypeText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  visitTypeTextSelected: {
    color: COLORS.primaryBlue,
    fontWeight: '600',
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  submitButton: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.white,
  },
});
