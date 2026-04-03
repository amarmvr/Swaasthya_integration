import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

interface ChecklistItemProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  testID?: string;
}

export default function ChecklistItem({ label, checked, onToggle, testID }: ChecklistItemProps) {
  return (
    <TouchableOpacity
      testID={testID}
      style={styles.container}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Ionicons name="checkmark" size={16} color={Colors.text.inverse} />}
      </View>
      <Text style={[styles.label, checked && styles.labelChecked]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s + 2,
    paddingHorizontal: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    minHeight: 48,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: Radius.s,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  checkboxChecked: {
    backgroundColor: Colors.status.success,
    borderColor: Colors.status.success,
  },
  label: {
    ...Typography.body,
    color: Colors.text.primary,
    flex: 1,
  },
  labelChecked: {
    color: Colors.text.secondary,
  },
});
