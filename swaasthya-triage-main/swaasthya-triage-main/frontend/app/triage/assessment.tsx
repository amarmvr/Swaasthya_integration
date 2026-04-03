import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const C = {
  primary: '#2F6EDB', bg: '#F4F7FB', white: '#FFFFFF',
  red: '#E74C3C', yellow: '#F5A623', green: '#2ECC71',
  text: '#111827', textSec: '#6B7280', border: '#E5E7EB',
  redBg: '#FDE8E8', yellowBg: '#FEF3C7', greenBg: '#DCFCE7', blueBg: '#DBEAFE',
};

const CONSCIOUSNESS_OPTS = ['Alert', 'Confused', 'Drowsy', 'Unconscious'];
const GENDER_OPTS = ['Male', 'Female', 'Other'];
const EMERGENCY_SYMPTOMS = [
  { id: 'chest_pain', label: 'Chest Pain', icon: 'heart-pulse' },
  { id: 'severe_bleeding', label: 'Severe Bleeding', icon: 'water' },
  { id: 'breathlessness', label: 'Breathlessness', icon: 'weather-windy' },
  { id: 'trauma', label: 'Trauma', icon: 'ambulance' },
  { id: 'stroke_symptoms', label: 'Stroke Symptoms', icon: 'head-cog' },
];

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function FormInput({ label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false }: any) {
  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        testID={`input-${label.toLowerCase().replace(/\s+/g, '-')}`}
        style={[styles.input, multiline && styles.inputMulti]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );
}

export default function AssessmentForm() {
  const router = useRouter();
  const { prefill } = useLocalSearchParams<{ prefill: string }>();
  const scrollRef = useRef<ScrollView>(null);

  // Parse prefill data if coming from Re-Assess
  const prefillData = (() => { try { return prefill ? JSON.parse(prefill) : null; } catch { return null; } })();

  // Patient Details
  const [name, setName] = useState(prefillData?.name || '');
  const [age, setAge] = useState(prefillData?.age || '');
  const [gender, setGender] = useState(prefillData?.gender || 'Male');
  const [patientId, setPatientId] = useState(prefillData?.patientId || '');
  const [complaint, setComplaint] = useState(prefillData?.complaint || '');

  // Vitals
  const [bp, setBp] = useState(prefillData?.bp || '');
  const [pulse, setPulse] = useState(prefillData?.pulse || '');
  const [respRate, setRespRate] = useState(prefillData?.respRate || '');
  const [temperature, setTemperature] = useState(prefillData?.temperature || '');
  const [spo2, setSpo2] = useState(prefillData?.spo2 || '');

  // Clinical
  const [painScore, setPainScore] = useState<number>(prefillData?.painScore ?? 0);
  const [consciousness, setConsciousness] = useState(prefillData?.consciousness || 'Alert');
  const [symptoms, setSymptoms] = useState<string[]>(prefillData?.symptoms || []);

  const [loading, setLoading] = useState(false);
  const isReAssess = !!prefillData;

  const toggleSymptom = (id: string) => {
    setSymptoms(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const getPainColor = (n: number) => {
    if (n <= 3) return C.green;
    if (n <= 6) return C.yellow;
    return C.red;
  };

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const validate = () => {
    if (!name.trim()) { showAlert('Required', 'Please enter patient name'); return false; }
    if (!age.trim()) { showAlert('Required', 'Please enter patient age'); return false; }
    if (!complaint.trim()) { showAlert('Required', 'Please enter chief complaint'); return false; }
    return true;
  };

  const handleAssess = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        patient_name: name.trim(),
        age: parseInt(age) || 0,
        gender,
        patient_id: patientId.trim() || undefined,
        chief_complaint: complaint.trim(),
        blood_pressure: bp.trim() || '120/80',
        pulse: parseFloat(pulse) || 80,
        respiratory_rate: parseFloat(respRate) || 16,
        temperature: parseFloat(temperature) || 98.6,
        spo2: parseFloat(spo2) || 98,
        pain_score: painScore,
        consciousness,
        emergency_symptoms: symptoms,
        assessed_by: 'Dr. Nikita',
      };

      const res = await fetch(`${BACKEND_URL}/api/triage/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Assessment failed');
      const result = await res.json();
      router.push({ pathname: '/triage/result', params: { data: JSON.stringify(result) } });
    } catch (e) {
      if (Platform.OS === 'web') {
        window.alert('Error: Assessment failed. Please try again.');
      } else {
        Alert.alert('Error', 'Assessment failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Image source={require('../../assets/images/yantram-logo.png')} style={styles.logo} />
          <Text style={styles.headerTitle}>{isReAssess ? 'Re-Assessment' : 'Patient Assessment'}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView ref={scrollRef} style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

          {/* Patient Details */}
          <SectionCard title="👤 Patient Details">
            <FormInput label="Full Name *" value={name} onChangeText={setName} placeholder="Enter patient name" />
            <FormInput label="Age *" value={age} onChangeText={setAge} placeholder="Years" keyboardType="numeric" />
            <View style={styles.inputWrap}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.pillRow}>
                {GENDER_OPTS.map(g => (
                  <TouchableOpacity
                    key={g} testID={`gender-${g.toLowerCase()}`}
                    style={[styles.pill, gender === g && styles.pillActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.pillText, gender === g && styles.pillTextActive]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <FormInput label="Patient ID (optional)" value={patientId} onChangeText={setPatientId} placeholder="Auto-generated if blank" />
          </SectionCard>

          {/* Chief Complaint */}
          <SectionCard title="📋 Chief Complaint *">
            <View style={styles.inputWrap}>
              <TextInput
                testID="input-chief-complaint"
                style={[styles.input, styles.inputMulti]}
                value={complaint}
                onChangeText={setComplaint}
                placeholder="Describe the main reason for visit..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />
            </View>
          </SectionCard>

          {/* Vital Signs */}
          <SectionCard title="💓 Vital Signs">
            <View style={styles.vitalsGrid}>
              {[
                { label: 'Blood Pressure (mmHg)', val: bp, set: setBp, placeholder: '120/80', flex: 2 },
                { label: 'Pulse (bpm)', val: pulse, set: setPulse, placeholder: '80', flex: 1, kb: 'numeric' },
              ].map(v => (
                <View key={v.label} style={[styles.vitalItem, { flex: v.flex }]}>
                  <Text style={styles.inputLabel}>{v.label}</Text>
                  <TextInput
                    testID={`vital-${v.label.toLowerCase().replace(/\s+/g, '-').substring(0, 10)}`}
                    style={styles.input}
                    value={v.val}
                    onChangeText={v.set}
                    placeholder={v.placeholder}
                    placeholderTextColor="#9CA3AF"
                    keyboardType={(v.kb || 'default') as any}
                  />
                </View>
              ))}
            </View>
            <View style={styles.vitalsGrid}>
              {[
                { label: 'Resp. Rate (/min)', val: respRate, set: setRespRate, placeholder: '16' },
                { label: 'Temperature (°F)', val: temperature, set: setTemperature, placeholder: '98.6' },
                { label: 'SpO₂ (%)', val: spo2, set: setSpo2, placeholder: '98' },
              ].map(v => (
                <View key={v.label} style={[styles.vitalItem, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>{v.label}</Text>
                  <TextInput
                    testID={`vital-${v.label.toLowerCase().replace(/[^a-z]/g, '-').substring(0, 10)}`}
                    style={styles.input}
                    value={v.val}
                    onChangeText={v.set}
                    placeholder={v.placeholder}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                  />
                </View>
              ))}
            </View>
          </SectionCard>

          {/* Clinical Assessment */}
          <SectionCard title="🩺 Clinical Assessment">
            <View style={styles.inputWrap}>
              <Text style={styles.inputLabel}>Pain Score: <Text style={{ color: getPainColor(painScore), fontWeight: '800' }}>{painScore}/10</Text></Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, gap: 8 }}>
                {Array.from({ length: 11 }, (_, n) => (
                  <TouchableOpacity
                    key={n}
                    testID={`pain-${n}`}
                    style={[styles.painBtn, { backgroundColor: painScore === n ? getPainColor(n) : '#F3F4F6', borderColor: getPainColor(n) }]}
                    onPress={() => setPainScore(n)}
                  >
                    <Text style={[styles.painBtnText, { color: painScore === n ? C.white : getPainColor(n) }]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.inputLabel}>Consciousness Level</Text>
              <View style={styles.pillRow}>
                {CONSCIOUSNESS_OPTS.map(opt => {
                  const clr = opt === 'Alert' ? C.green : opt === 'Confused' ? C.yellow : opt === 'Drowsy' ? C.yellow : C.red;
                  return (
                    <TouchableOpacity
                      key={opt}
                      testID={`consciousness-${opt.toLowerCase()}`}
                      style={[styles.pill, consciousness === opt && { backgroundColor: clr, borderColor: clr }]}
                      onPress={() => setConsciousness(opt)}
                    >
                      <Text style={[styles.pillText, consciousness === opt && styles.pillTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </SectionCard>

          {/* Emergency Symptoms */}
          <SectionCard title="🚨 Emergency Symptoms">
            {EMERGENCY_SYMPTOMS.map(s => (
              <TouchableOpacity
                key={s.id}
                testID={`symptom-${s.id}`}
                style={[styles.symptomRow, symptoms.includes(s.id) && styles.symptomRowActive]}
                onPress={() => toggleSymptom(s.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, symptoms.includes(s.id) && styles.checkboxActive]}>
                  {symptoms.includes(s.id) && <Ionicons name="checkmark" size={14} color={C.white} />}
                </View>
                <MaterialCommunityIcons
                  name={s.icon as any}
                  size={20}
                  color={symptoms.includes(s.id) ? C.red : C.textSec}
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.symptomLabel, symptoms.includes(s.id) && { color: C.red, fontWeight: '700' }]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </SectionCard>

        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            testID="assess-btn"
            style={[styles.assessBtn, loading && { opacity: 0.7 }]}
            onPress={handleAssess}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={C.white} size="small" />
              : <>
                  <MaterialCommunityIcons name="clipboard-check" size={22} color={C.white} style={{ marginRight: 8 }} />
                  <Text style={styles.assessBtnText}>Assess & Assign Zone</Text>
                </>
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  scroll: { flex: 1 },
  sectionCard: { backgroundColor: C.white, marginHorizontal: 16, marginTop: 14, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 14 },
  inputWrap: { marginBottom: 14 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: C.textSec, marginBottom: 6 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: C.border, borderRadius: 10, height: 48, paddingHorizontal: 14, fontSize: 15, color: C.text },
  inputMulti: { height: 90, paddingTop: 12, textAlignVertical: 'top' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 24, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#F9FAFB' },
  pillActive: { backgroundColor: C.primary, borderColor: C.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: C.textSec },
  pillTextActive: { color: C.white },
  vitalsGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  vitalItem: { },
  painBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  painBtnText: { fontSize: 13, fontWeight: '700' },
  symptomRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 12, borderRadius: 10, marginBottom: 6, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: C.border },
  symptomRowActive: { backgroundColor: C.redBg, borderColor: C.red },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.border, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: C.red, borderColor: C.red },
  symptomLabel: { fontSize: 14, color: C.text, flex: 1 },
  footer: { backgroundColor: C.white, padding: 16, borderTopWidth: 1, borderTopColor: C.border },
  assessBtn: { backgroundColor: C.primary, borderRadius: 14, height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  assessBtnText: { fontSize: 16, fontWeight: '800', color: C.white },
});
