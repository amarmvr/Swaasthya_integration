#!/usr/bin/env python3
"""
Backend API Testing for Swaasthya OPD System
Tests all backend APIs as specified in the review request
"""
import requests
import json
import uuid
from datetime import datetime, date
import time
import sys

# Backend URL Configuration
BACKEND_URL = "https://vitals-tracker-47.preview.emergentagent.com/api"

class SwaasthyaOPDTester:
    def __init__(self):
        self.session = requests.Session()
        self.test_data = {}
        self.results = []
        print(f"🏥 Swaasthya OPD Backend API Tester")
        print(f"Backend URL: {BACKEND_URL}")
        print("=" * 60)
        
    def log(self, test_name, success, message="", response_data=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if message:
            print(f"    {message}")
        if response_data and not success:
            print(f"    Response: {response_data}")
        print()
        
        self.results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response': response_data
        })
        
    def test_dashboard_api(self):
        """Test Dashboard API - GET /api/opd/dashboard"""
        try:
            response = self.session.get(f"{BACKEND_URL}/opd/dashboard")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ['todays_patients', 'waiting_patients', 'completed_consultations', 'followups_scheduled']
                
                if all(field in data for field in required_fields):
                    self.log("Dashboard API", True, f"Returns all required fields: {required_fields}")
                    return True
                else:
                    missing = [f for f in required_fields if f not in data]
                    self.log("Dashboard API", False, f"Missing fields: {missing}", data)
                    return False
            else:
                self.log("Dashboard API", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log("Dashboard API", False, f"Exception: {str(e)}")
            return False
    
    def test_patient_apis(self):
        """Test all Patient APIs"""
        success_count = 0
        
        # Test 1: Create Patient
        try:
            patient_data = {
                "name": "Rajesh Kumar",
                "age": 45,
                "gender": "Male",
                "phone": "+91-9876543210",
                "chief_complaint": "Chest pain and shortness of breath",
                "department": "Cardiology",
                "doctor": "Dr. Sharma",
                "visit_type": "New"
            }
            
            response = self.session.post(f"{BACKEND_URL}/patients", json=patient_data)
            
            if response.status_code == 200:
                patient = response.json()
                if 'id' in patient and 'patient_id' in patient:
                    self.test_data['patient_id'] = patient['id']
                    self.test_data['patient_data'] = patient
                    self.log("Create Patient", True, f"Created patient: {patient['patient_id']}")
                    success_count += 1
                else:
                    self.log("Create Patient", False, "Missing id or patient_id in response", patient)
            else:
                self.log("Create Patient", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Create Patient", False, f"Exception: {str(e)}")
            
        # Test 2: Get All Patients
        try:
            response = self.session.get(f"{BACKEND_URL}/patients")
            
            if response.status_code == 200:
                patients = response.json()
                if isinstance(patients, list):
                    self.log("Get All Patients", True, f"Retrieved {len(patients)} patients")
                    success_count += 1
                else:
                    self.log("Get All Patients", False, "Response is not a list", patients)
            else:
                self.log("Get All Patients", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get All Patients", False, f"Exception: {str(e)}")
            
        # Test 3: Get Patients with Status Filter
        try:
            response = self.session.get(f"{BACKEND_URL}/patients?status=Waiting")
            
            if response.status_code == 200:
                patients = response.json()
                self.log("Get Patients (Status Filter)", True, f"Retrieved {len(patients)} waiting patients")
                success_count += 1
            else:
                self.log("Get Patients (Status Filter)", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get Patients (Status Filter)", False, f"Exception: {str(e)}")
            
        # Test 4: Get Single Patient (if we have patient_id)
        if 'patient_id' in self.test_data:
            try:
                patient_id = self.test_data['patient_id']
                response = self.session.get(f"{BACKEND_URL}/patients/{patient_id}")
                
                if response.status_code == 200:
                    patient = response.json()
                    if patient.get('id') == patient_id:
                        self.log("Get Single Patient", True, f"Retrieved patient {patient_id}")
                        success_count += 1
                    else:
                        self.log("Get Single Patient", False, "Patient ID mismatch", patient)
                else:
                    self.log("Get Single Patient", False, f"HTTP {response.status_code}", response.text)
                    
            except Exception as e:
                self.log("Get Single Patient", False, f"Exception: {str(e)}")
                
        # Test 5: Update Patient (if we have patient_id)
        if 'patient_id' in self.test_data:
            try:
                patient_id = self.test_data['patient_id']
                update_data = {
                    "status": "In Consultation",
                    "chief_complaint": "Updated: Chest pain with mild fever"
                }
                
                response = self.session.put(f"{BACKEND_URL}/patients/{patient_id}", json=update_data)
                
                if response.status_code == 200:
                    patient = response.json()
                    if patient.get('status') == 'In Consultation':
                        self.log("Update Patient", True, f"Updated patient status to In Consultation")
                        success_count += 1
                    else:
                        self.log("Update Patient", False, "Status not updated correctly", patient)
                else:
                    self.log("Update Patient", False, f"HTTP {response.status_code}", response.text)
                    
            except Exception as e:
                self.log("Update Patient", False, f"Exception: {str(e)}")
                
        return success_count >= 4
    
    def test_symptoms_apis(self):
        """Test Symptoms APIs"""
        if 'patient_id' not in self.test_data:
            self.log("Symptoms APIs", False, "No patient_id available for testing")
            return False
            
        success_count = 0
        patient_id = self.test_data['patient_id']
        
        # Test 1: Create Symptom
        try:
            symptom_data = {
                "patient_id": patient_id,
                "name": "Chest Pain",
                "severity": "Moderate",
                "duration": "2 hours",
                "notes": "Sharp pain in center of chest, worsens with deep breathing"
            }
            
            response = self.session.post(f"{BACKEND_URL}/symptoms", json=symptom_data)
            
            if response.status_code == 200:
                symptom = response.json()
                if 'id' in symptom:
                    self.test_data['symptom_id'] = symptom['id']
                    self.log("Create Symptom", True, f"Created symptom: {symptom['name']}")
                    success_count += 1
                else:
                    self.log("Create Symptom", False, "Missing id in response", symptom)
            else:
                self.log("Create Symptom", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Create Symptom", False, f"Exception: {str(e)}")
            
        # Test 2: Get Patient Symptoms
        try:
            response = self.session.get(f"{BACKEND_URL}/symptoms/{patient_id}")
            
            if response.status_code == 200:
                symptoms = response.json()
                if isinstance(symptoms, list) and len(symptoms) > 0:
                    self.log("Get Patient Symptoms", True, f"Retrieved {len(symptoms)} symptoms")
                    success_count += 1
                else:
                    self.log("Get Patient Symptoms", True, "No symptoms found (empty list)")
                    success_count += 1
            else:
                self.log("Get Patient Symptoms", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get Patient Symptoms", False, f"Exception: {str(e)}")
            
        # Test 3: Update Symptom (if we have symptom_id)
        if 'symptom_id' in self.test_data:
            try:
                symptom_id = self.test_data['symptom_id']
                update_data = {
                    "severity": "Severe",
                    "notes": "Updated: Pain intensity increased, radiating to left arm"
                }
                
                response = self.session.put(f"{BACKEND_URL}/symptoms/{symptom_id}", json=update_data)
                
                if response.status_code == 200:
                    symptom = response.json()
                    if symptom.get('severity') == 'Severe':
                        self.log("Update Symptom", True, "Symptom updated successfully")
                        success_count += 1
                    else:
                        self.log("Update Symptom", False, "Severity not updated correctly", symptom)
                else:
                    self.log("Update Symptom", False, f"HTTP {response.status_code}", response.text)
                    
            except Exception as e:
                self.log("Update Symptom", False, f"Exception: {str(e)}")
                
        return success_count >= 2
    
    def test_vitals_apis(self):
        """Test Vitals APIs"""
        if 'patient_id' not in self.test_data:
            self.log("Vitals APIs", False, "No patient_id available for testing")
            return False
            
        success_count = 0
        patient_id = self.test_data['patient_id']
        
        # Test 1: Create Vitals
        try:
            vitals_data = {
                "patient_id": patient_id,
                "blood_pressure_systolic": 140,
                "blood_pressure_diastolic": 90,
                "pulse": 85,
                "respiratory_rate": 18,
                "temperature": 98.6,
                "spo2": 97
            }
            
            response = self.session.post(f"{BACKEND_URL}/vitals", json=vitals_data)
            
            if response.status_code == 200:
                vitals = response.json()
                if 'id' in vitals:
                    self.test_data['vitals_id'] = vitals['id']
                    self.log("Create Vitals", True, f"Created vitals: BP {vitals['blood_pressure_systolic']}/{vitals['blood_pressure_diastolic']}")
                    success_count += 1
                else:
                    self.log("Create Vitals", False, "Missing id in response", vitals)
            else:
                self.log("Create Vitals", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Create Vitals", False, f"Exception: {str(e)}")
            
        # Test 2: Get Patient Vitals
        try:
            response = self.session.get(f"{BACKEND_URL}/vitals/{patient_id}")
            
            if response.status_code == 200:
                vitals_list = response.json()
                if isinstance(vitals_list, list):
                    self.log("Get Patient Vitals", True, f"Retrieved {len(vitals_list)} vitals records")
                    success_count += 1
                else:
                    self.log("Get Patient Vitals", False, "Response is not a list", vitals_list)
            else:
                self.log("Get Patient Vitals", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get Patient Vitals", False, f"Exception: {str(e)}")
            
        # Test 3: Get Latest Vitals
        try:
            response = self.session.get(f"{BACKEND_URL}/vitals/{patient_id}/latest")
            
            if response.status_code == 200:
                latest_vitals = response.json()
                # Can be null if no vitals exist
                if latest_vitals is None or isinstance(latest_vitals, dict):
                    self.log("Get Latest Vitals", True, "Retrieved latest vitals")
                    success_count += 1
                else:
                    self.log("Get Latest Vitals", False, "Unexpected response format", latest_vitals)
            else:
                self.log("Get Latest Vitals", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get Latest Vitals", False, f"Exception: {str(e)}")
            
        return success_count >= 3
    
    def test_medications_apis(self):
        """Test Medications APIs"""
        if 'patient_id' not in self.test_data:
            self.log("Medications APIs", False, "No patient_id available for testing")
            return False
            
        success_count = 0
        patient_id = self.test_data['patient_id']
        
        # Test 1: Create Medication
        try:
            medication_data = {
                "patient_id": patient_id,
                "drug_name": "Aspirin",
                "dose": "75mg",
                "route": "Oral",
                "frequency": "Once daily",
                "duration": "30 days"
            }
            
            response = self.session.post(f"{BACKEND_URL}/medications", json=medication_data)
            
            if response.status_code == 200:
                medication = response.json()
                if 'id' in medication:
                    self.test_data['medication_id'] = medication['id']
                    self.log("Create Medication", True, f"Created medication: {medication['drug_name']} {medication['dose']}")
                    success_count += 1
                else:
                    self.log("Create Medication", False, "Missing id in response", medication)
            else:
                self.log("Create Medication", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Create Medication", False, f"Exception: {str(e)}")
            
        # Test 2: Get Patient Medications
        try:
            response = self.session.get(f"{BACKEND_URL}/medications/{patient_id}")
            
            if response.status_code == 200:
                medications = response.json()
                if isinstance(medications, list):
                    self.log("Get Patient Medications", True, f"Retrieved {len(medications)} medications")
                    success_count += 1
                else:
                    self.log("Get Patient Medications", False, "Response is not a list", medications)
            else:
                self.log("Get Patient Medications", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get Patient Medications", False, f"Exception: {str(e)}")
            
        # Test 3: Delete Medication (if we have medication_id)
        if 'medication_id' in self.test_data:
            try:
                medication_id = self.test_data['medication_id']
                response = self.session.delete(f"{BACKEND_URL}/medications/{medication_id}")
                
                if response.status_code == 200:
                    result = response.json()
                    if 'message' in result:
                        self.log("Delete Medication", True, "Medication deleted successfully")
                        success_count += 1
                    else:
                        self.log("Delete Medication", False, "Unexpected response format", result)
                else:
                    self.log("Delete Medication", False, f"HTTP {response.status_code}", response.text)
                    
            except Exception as e:
                self.log("Delete Medication", False, f"Exception: {str(e)}")
                
        return success_count >= 2
    
    def test_followup_apis(self):
        """Test Follow-up APIs"""
        if 'patient_id' not in self.test_data:
            self.log("Follow-up APIs", False, "No patient_id available for testing")
            return False
            
        success_count = 0
        patient_id = self.test_data['patient_id']
        
        # Test 1: Create Follow-up
        try:
            followup_data = {
                "patient_id": patient_id,
                "scheduled_date": "2024-04-15",
                "doctor": "Dr. Sharma",
                "notes": "Follow-up for chest pain evaluation"
            }
            
            response = self.session.post(f"{BACKEND_URL}/followups", json=followup_data)
            
            if response.status_code == 200:
                followup = response.json()
                if 'id' in followup:
                    self.test_data['followup_id'] = followup['id']
                    self.log("Create Follow-up", True, f"Created follow-up for {followup['scheduled_date']}")
                    success_count += 1
                else:
                    self.log("Create Follow-up", False, "Missing id in response", followup)
            else:
                self.log("Create Follow-up", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Create Follow-up", False, f"Exception: {str(e)}")
            
        # Test 2: Get All Follow-ups
        try:
            response = self.session.get(f"{BACKEND_URL}/followups")
            
            if response.status_code == 200:
                followups = response.json()
                if isinstance(followups, list):
                    self.log("Get All Follow-ups", True, f"Retrieved {len(followups)} follow-ups")
                    success_count += 1
                else:
                    self.log("Get All Follow-ups", False, "Response is not a list", followups)
            else:
                self.log("Get All Follow-ups", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Get All Follow-ups", False, f"Exception: {str(e)}")
            
        return success_count >= 2
    
    def test_discharge_emergency_apis(self):
        """Test Discharge and Emergency APIs"""
        if 'patient_id' not in self.test_data:
            self.log("Discharge/Emergency APIs", False, "No patient_id available for testing")
            return False
            
        success_count = 0
        patient_id = self.test_data['patient_id']
        
        # Test 1: Send to Emergency
        try:
            response = self.session.post(f"{BACKEND_URL}/patients/{patient_id}/emergency")
            
            if response.status_code == 200:
                result = response.json()
                if 'message' in result:
                    self.log("Send to Emergency", True, "Patient sent to Emergency")
                    success_count += 1
                else:
                    self.log("Send to Emergency", False, "Unexpected response format", result)
            else:
                self.log("Send to Emergency", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Send to Emergency", False, f"Exception: {str(e)}")
            
        # Test 2: Discharge Patient
        try:
            response = self.session.post(f"{BACKEND_URL}/patients/{patient_id}/discharge")
            
            if response.status_code == 200:
                result = response.json()
                if 'message' in result:
                    self.log("Discharge Patient", True, "Patient discharged successfully")
                    success_count += 1
                else:
                    self.log("Discharge Patient", False, "Unexpected response format", result)
            else:
                self.log("Discharge Patient", False, f"HTTP {response.status_code}", response.text)
                
        except Exception as e:
            self.log("Discharge Patient", False, f"Exception: {str(e)}")
            
        return success_count >= 2
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Backend API Tests...")
        print()
        
        test_results = {
            'Dashboard API': self.test_dashboard_api(),
            'Patient APIs': self.test_patient_apis(),
            'Symptoms APIs': self.test_symptoms_apis(),
            'Vitals APIs': self.test_vitals_apis(),
            'Medications APIs': self.test_medications_apis(),
            'Follow-up APIs': self.test_followup_apis(),
            'Discharge/Emergency APIs': self.test_discharge_emergency_apis()
        }
        
        # Summary
        print("=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed_count = sum(1 for result in test_results.values() if result)
        total_count = len(test_results)
        
        for test_group, passed in test_results.items():
            status = "✅ PASS" if passed else "❌ FAIL"
            print(f"{status} {test_group}")
            
        print()
        print(f"Overall Result: {passed_count}/{total_count} test groups passed")
        
        if passed_count == total_count:
            print("🎉 ALL BACKEND TESTS PASSED!")
            return True
        else:
            print(f"⚠️  {total_count - passed_count} test group(s) failed")
            return False

if __name__ == "__main__":
    tester = SwaasthyaOPDTester()
    success = tester.run_all_tests()
    
    if not success:
        sys.exit(1)