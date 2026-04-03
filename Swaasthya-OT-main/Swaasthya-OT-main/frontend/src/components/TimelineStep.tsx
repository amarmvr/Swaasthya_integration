import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../theme/colors';

interface TimelineStepProps {
  label: string;
  completed: boolean;
  active: boolean;
  isLast?: boolean;
  time?: string;
  testID?: string;
}

export default function TimelineStep({ label, completed, active, isLast, time, testID }: TimelineStepProps) {
  const dotColor = completed
    ? Colors.status.success
    : active
    ? Colors.primary
    : Colors.border;

  return (
    <View testID={testID} style={styles.container}>
      <View style={styles.timeline}>
        <View style={[styles.dot, { backgroundColor: dotColor }]}>
          {completed && <Ionicons name="checkmark" size={14} color={Colors.text.inverse} />}
          {active && !completed && <View style={styles.activePulse} />}
        </View>
        {!isLast && (
          <View style={[styles.line, completed && styles.lineCompleted]} />
        )}
      </View>
      <View style={styles.content}>
        <Text style={[
          styles.label,
          completed && styles.labelCompleted,
          active && styles.labelActive,
        ]}>
          {label}
        </Text>
        {time && <Text style={styles.time}>{time}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    minHeight: 60,
  },
  timeline: {
    alignItems: 'center',
    width: 32,
    marginRight: Spacing.m,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.text.inverse,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: Colors.status.success,
  },
  content: {
    flex: 1,
    paddingBottom: Spacing.m,
  },
  label: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
  labelCompleted: {
    color: Colors.status.success,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  time: {
    ...Typography.small,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
});
