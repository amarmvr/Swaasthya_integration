import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../src/theme/colors';
import { useOT } from '../../src/context/OTContext';
import PatientCard from '../../src/components/PatientCard';

export default function ElectiveList() {
  const router = useRouter();
  const { electivePatients, selectPatient } = useOT();

  const handlePatientPress = (id: string) => {
    selectPatient(id);
    router.push('/ot/preop');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity testID="elective-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Ionicons name="calendar" size={24} color={Colors.primary} />
        <Text style={styles.title}>Elective Patient List</Text>
      </View>

      <View style={styles.countBar}>
        <Text style={styles.countText}>{electivePatients.length} Scheduled Cases</Text>
        <View style={styles.scheduleBadge}>
          <Ionicons name="time" size={14} color={Colors.primary} />
          <Text style={styles.scheduleText}>Scheduled Queue</Text>
        </View>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {electivePatients.map((patient) => (
          <PatientCard
            key={patient.id}
            testID={`elective-patient-${patient.id}`}
            name={patient.name}
            age={patient.age}
            gender={patient.gender}
            diagnosis={patient.diagnosis}
            surgeryType={patient.surgeryType}
            time={patient.requestedTime}
            date={patient.requestedDate}
            isEmergency={patient.isEmergency}
            status={patient.status}
            room={patient.room}
            onPress={() => handlePatientPress(patient.id)}
          />
        ))}
        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...Typography.h2, color: Colors.text.primary, flex: 1 },
  countBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingBottom: Spacing.s,
  },
  countText: { ...Typography.caption, color: Colors.text.secondary },
  scheduleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.status.infoBg,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  scheduleText: { ...Typography.small, color: Colors.primary, fontWeight: '600' },
  list: { flex: 1, paddingHorizontal: Spacing.m },
});
