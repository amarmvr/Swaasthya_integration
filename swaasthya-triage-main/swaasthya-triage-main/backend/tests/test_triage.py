"""Backend tests for Swaasthya Triage Module"""
import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')


@pytest.fixture
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


class TestTriageStats:
    """Test /api/triage/stats endpoint"""

    def test_stats_returns_200(self, session):
        r = session.get(f"{BASE_URL}/api/triage/stats")
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"

    def test_stats_has_required_fields(self, session):
        r = session.get(f"{BASE_URL}/api/triage/stats")
        data = r.json()
        assert "red" in data
        assert "yellow" in data
        assert "green" in data
        assert "total" in data

    def test_stats_values_are_numbers(self, session):
        r = session.get(f"{BASE_URL}/api/triage/stats")
        data = r.json()
        assert isinstance(data["red"], int)
        assert isinstance(data["yellow"], int)
        assert isinstance(data["green"], int)
        assert isinstance(data["total"], int)


class TestRecentActivity:
    """Test /api/triage/recent-activity endpoint"""

    def test_recent_activity_returns_200(self, session):
        r = session.get(f"{BASE_URL}/api/triage/recent-activity")
        assert r.status_code == 200

    def test_recent_activity_returns_list(self, session):
        r = session.get(f"{BASE_URL}/api/triage/recent-activity")
        data = r.json()
        assert isinstance(data, list)

    def test_recent_activity_has_patients(self, session):
        r = session.get(f"{BASE_URL}/api/triage/recent-activity")
        data = r.json()
        assert len(data) > 0, "Expected demo patients to be seeded"

    def test_recent_activity_patient_fields(self, session):
        r = session.get(f"{BASE_URL}/api/triage/recent-activity")
        data = r.json()
        if data:
            p = data[0]
            assert "patient_name" in p
            assert "zone" in p
            assert "chief_complaint" in p
            assert "assessed_at" in p
            assert "_id" not in p, "MongoDB _id should not be exposed"


class TestAssess:
    """Test POST /api/triage/assess"""

    def test_assess_green_zone(self, session):
        payload = {
            "patient_name": "TEST_Green Patient",
            "age": 25,
            "gender": "Male",
            "chief_complaint": "Minor headache",
            "blood_pressure": "120/80",
            "pulse": 75,
            "respiratory_rate": 16,
            "temperature": 98.6,
            "spo2": 99,
            "pain_score": 1,
            "consciousness": "Alert",
            "emergency_symptoms": []
        }
        r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["zone"] == "GREEN"

    def test_assess_red_zone_critical_vitals(self, session):
        """Critical vitals should result in RED zone"""
        payload = {
            "patient_name": "TEST_Red Patient",
            "age": 60,
            "gender": "Male",
            "chief_complaint": "Chest pain and breathlessness",
            "blood_pressure": "80/50",
            "pulse": 140,
            "respiratory_rate": 35,
            "temperature": 104.5,
            "spo2": 85,
            "pain_score": 9,
            "consciousness": "Unconscious",
            "emergency_symptoms": ["chest_pain", "breathlessness", "severe_bleeding"]
        }
        r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["zone"] == "RED", f"Expected RED, got {data['zone']}"

    def test_assess_response_has_required_fields(self, session):
        payload = {
            "patient_name": "TEST_Field Check",
            "age": 30,
            "gender": "Female",
            "chief_complaint": "Fever",
            "consciousness": "Alert"
        }
        r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert "zone" in data
        assert "zone_label" in data
        assert "patient_id" in data
        assert "acuity_reasons" in data
        assert "_id" not in data

    def test_assess_generates_patient_id(self, session):
        """If no patient_id provided, should auto-generate"""
        payload = {
            "patient_name": "TEST_AutoID",
            "age": 20,
            "gender": "Male",
            "chief_complaint": "Cold",
            "consciousness": "Alert"
        }
        r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["patient_id"], "patient_id should be auto-generated"
        assert data["patient_id"].startswith("TRG-")

    def test_assess_yellow_zone(self, session):
        payload = {
            "patient_name": "TEST_Yellow Patient",
            "age": 45,
            "gender": "Female",
            "chief_complaint": "High fever",
            "blood_pressure": "145/95",
            "pulse": 105,
            "respiratory_rate": 22,
            "temperature": 103.5,
            "spo2": 94,
            "pain_score": 5,
            "consciousness": "Alert",
            "emergency_symptoms": []
        }
        r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["zone"] in ["YELLOW", "RED"]  # could be either depending on score


class TestSendToEmergency:
    """Test PUT /api/triage/patient/{id}/send-to-emergency"""

    def test_send_to_emergency_returns_200(self, session):
        # First create a patient
        payload = {
            "patient_name": "TEST_Emergency Send",
            "age": 50,
            "gender": "Male",
            "chief_complaint": "Critical condition",
            "consciousness": "Alert"
        }
        create_r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        assert create_r.status_code == 200
        patient_id = create_r.json()["patient_id"]

        r = session.put(f"{BASE_URL}/api/triage/patient/{patient_id}/send-to-emergency")
        assert r.status_code == 200

    def test_send_to_emergency_response(self, session):
        payload = {
            "patient_name": "TEST_Emergency Resp",
            "age": 40,
            "gender": "Female",
            "chief_complaint": "Test",
            "consciousness": "Alert"
        }
        create_r = session.post(f"{BASE_URL}/api/triage/assess", json=payload)
        patient_id = create_r.json()["patient_id"]

        r = session.put(f"{BASE_URL}/api/triage/patient/{patient_id}/send-to-emergency")
        data = r.json()
        assert "message" in data
