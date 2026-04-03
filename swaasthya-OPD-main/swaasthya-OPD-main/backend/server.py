from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, date
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ========================= MODELS =========================

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Patient Models
class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str
    phone: str
    chief_complaint: str
    department: str
    doctor: str
    visit_type: str  # "New" or "Follow-up"

class Patient(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str = Field(default_factory=lambda: f"OPD-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:4].upper()}")
    name: str
    age: int
    gender: str
    phone: str
    chief_complaint: str
    department: str
    doctor: str
    visit_type: str
    status: str = "Waiting"  # Waiting, In Consultation, Completed, Follow-up
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    chief_complaint: Optional[str] = None
    department: Optional[str] = None
    doctor: Optional[str] = None
    visit_type: Optional[str] = None
    status: Optional[str] = None

# Symptom Models
class SymptomCreate(BaseModel):
    patient_id: str
    name: str
    severity: str  # Mild, Moderate, Severe
    duration: str
    notes: Optional[str] = ""
    status: str = "Active"  # Active, Resolved

class Symptom(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    name: str
    severity: str
    duration: str
    notes: str = ""
    status: str = "Active"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SymptomUpdate(BaseModel):
    name: Optional[str] = None
    severity: Optional[str] = None
    duration: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

# Vitals Models
class VitalsCreate(BaseModel):
    patient_id: str
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    pulse: Optional[int] = None
    respiratory_rate: Optional[int] = None
    temperature: Optional[float] = None
    spo2: Optional[int] = None
    source: str = "Manual"  # Manual, Device

class Vitals(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    pulse: Optional[int] = None
    respiratory_rate: Optional[int] = None
    temperature: Optional[float] = None
    spo2: Optional[int] = None
    source: str = "Manual"
    recorded_at: datetime = Field(default_factory=datetime.utcnow)

# Medication Models
class MedicationCreate(BaseModel):
    patient_id: str
    drug_name: str
    dose: str
    route: str
    frequency: str
    duration: str
    instructions: Optional[str] = ""

class Medication(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    drug_name: str
    dose: str
    route: str
    frequency: str
    duration: str
    instructions: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MedicationUpdate(BaseModel):
    drug_name: Optional[str] = None
    dose: Optional[str] = None
    route: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    instructions: Optional[str] = None

# Procedure Models
class ProcedureCreate(BaseModel):
    patient_id: str
    name: str
    category: str  # General, Respiratory, Minor Surgical
    notes: Optional[str] = ""
    status: str = "Pending"  # Pending, Completed

class Procedure(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    name: str
    category: str
    notes: str = ""
    status: str = "Pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

class ProcedureUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

# Consultation Models
class ConsultationCreate(BaseModel):
    patient_id: str
    examination_findings: str
    diagnosis: str
    treatment_plan: str

class Consultation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    examination_findings: str
    diagnosis: str
    treatment_plan: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ConsultationUpdate(BaseModel):
    examination_findings: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None

# Report Models
class ReportCreate(BaseModel):
    patient_id: str
    title: str
    file_type: str
    file_data: str  # Base64 encoded
    notes: Optional[str] = ""

class Report(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    title: str
    file_type: str
    file_data: str
    notes: str = ""
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)

# Medical History Models
class MedicalHistoryCreate(BaseModel):
    patient_id: str
    past_illnesses: List[str] = []
    allergies: List[str] = []
    chronic_conditions: List[str] = []
    surgical_history: List[str] = []
    family_history: Optional[str] = ""

class MedicalHistory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    past_illnesses: List[str] = []
    allergies: List[str] = []
    chronic_conditions: List[str] = []
    surgical_history: List[str] = []
    family_history: str = ""
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class MedicalHistoryUpdate(BaseModel):
    past_illnesses: Optional[List[str]] = None
    allergies: Optional[List[str]] = None
    chronic_conditions: Optional[List[str]] = None
    surgical_history: Optional[List[str]] = None
    family_history: Optional[str] = None

# Follow-up Models
class FollowUpCreate(BaseModel):
    patient_id: str
    scheduled_date: str
    doctor: str
    notes: Optional[str] = ""

class FollowUp(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    scheduled_date: str
    doctor: str
    notes: str = ""
    status: str = "Scheduled"  # Scheduled, Completed, Cancelled
    created_at: datetime = Field(default_factory=datetime.utcnow)

class FollowUpUpdate(BaseModel):
    scheduled_date: Optional[str] = None
    doctor: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

# Admission Models
class AdmissionCreate(BaseModel):
    patient_id: str
    ward: str
    bed: str
    notes: Optional[str] = ""

class Admission(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    ward: str
    bed: str
    notes: str = ""
    admitted_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "Active"  # Active, Discharged

# Device Pairing Models
class DevicePairing(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    hub_id: str
    device_id: str
    device_type: str
    status: str = "Connected"
    paired_at: datetime = Field(default_factory=datetime.utcnow)

class DevicePairingCreate(BaseModel):
    patient_id: str
    hub_id: str
    device_id: str
    device_type: str

# Dashboard Stats
class DashboardStats(BaseModel):
    todays_patients: int
    waiting_patients: int
    completed_consultations: int
    followups_scheduled: int

# ========================= ROUTES =========================

# Status Routes
@api_router.get("/")
async def root():
    return {"message": "Swaasthya OPD API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Dashboard Routes
@api_router.get("/opd/dashboard", response_model=DashboardStats)
async def get_dashboard_stats():
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Get today's patients count
    todays_patients = await db.patients.count_documents({
        "created_at": {"$gte": today}
    })
    
    # Get waiting patients count
    waiting_patients = await db.patients.count_documents({
        "status": "Waiting"
    })
    
    # Get completed consultations count
    completed_consultations = await db.patients.count_documents({
        "status": "Completed",
        "updated_at": {"$gte": today}
    })
    
    # Get follow-ups scheduled
    followups_scheduled = await db.followups.count_documents({
        "status": "Scheduled"
    })
    
    return DashboardStats(
        todays_patients=todays_patients,
        waiting_patients=waiting_patients,
        completed_consultations=completed_consultations,
        followups_scheduled=followups_scheduled
    )

# Patient Routes
@api_router.post("/patients", response_model=Patient)
async def create_patient(patient: PatientCreate):
    patient_dict = patient.dict()
    patient_obj = Patient(**patient_dict)
    await db.patients.insert_one(patient_obj.dict())
    logger.info(f"Created patient: {patient_obj.patient_id}")
    return patient_obj

@api_router.get("/patients", response_model=List[Patient])
async def get_patients(status: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if status and status != "All":
        if status == "Follow-ups":
            query["status"] = "Follow-up"
        else:
            query["status"] = status
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"patient_id": {"$regex": search, "$options": "i"}},
            {"chief_complaint": {"$regex": search, "$options": "i"}}
        ]
    
    patients = await db.patients.find(query).sort("created_at", -1).to_list(1000)
    return [Patient(**patient) for patient in patients]

@api_router.get("/patients/{patient_id}", response_model=Patient)
async def get_patient(patient_id: str):
    patient = await db.patients.find_one({"id": patient_id})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return Patient(**patient)

@api_router.put("/patients/{patient_id}", response_model=Patient)
async def update_patient(patient_id: str, update: PatientUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await db.patients.update_one(
        {"id": patient_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    patient = await db.patients.find_one({"id": patient_id})
    return Patient(**patient)

@api_router.delete("/patients/{patient_id}")
async def delete_patient(patient_id: str):
    result = await db.patients.delete_one({"id": patient_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted successfully"}

# Symptoms Routes
@api_router.post("/symptoms", response_model=Symptom)
async def create_symptom(symptom: SymptomCreate):
    symptom_dict = symptom.dict()
    symptom_obj = Symptom(**symptom_dict)
    await db.symptoms.insert_one(symptom_obj.dict())
    return symptom_obj

@api_router.get("/symptoms/{patient_id}", response_model=List[Symptom])
async def get_symptoms(patient_id: str):
    symptoms = await db.symptoms.find({"patient_id": patient_id}).sort("created_at", -1).to_list(100)
    return [Symptom(**symptom) for symptom in symptoms]

@api_router.put("/symptoms/{symptom_id}", response_model=Symptom)
async def update_symptom(symptom_id: str, update: SymptomUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    
    result = await db.symptoms.update_one(
        {"id": symptom_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Symptom not found")
    
    symptom = await db.symptoms.find_one({"id": symptom_id})
    return Symptom(**symptom)

@api_router.delete("/symptoms/{symptom_id}")
async def delete_symptom(symptom_id: str):
    result = await db.symptoms.delete_one({"id": symptom_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Symptom not found")
    return {"message": "Symptom deleted successfully"}

# Vitals Routes
@api_router.post("/vitals", response_model=Vitals)
async def create_vitals(vitals: VitalsCreate):
    vitals_dict = vitals.dict()
    vitals_obj = Vitals(**vitals_dict)
    await db.vitals.insert_one(vitals_obj.dict())
    return vitals_obj

@api_router.get("/vitals/{patient_id}", response_model=List[Vitals])
async def get_vitals(patient_id: str, limit: int = 50):
    vitals = await db.vitals.find({"patient_id": patient_id}).sort("recorded_at", -1).to_list(limit)
    return [Vitals(**vital) for vital in vitals]

@api_router.get("/vitals/{patient_id}/latest", response_model=Optional[Vitals])
async def get_latest_vitals(patient_id: str):
    vital = await db.vitals.find_one(
        {"patient_id": patient_id},
        sort=[("recorded_at", -1)]
    )
    if not vital:
        return None
    return Vitals(**vital)

# Medications Routes
@api_router.post("/medications", response_model=Medication)
async def create_medication(medication: MedicationCreate):
    medication_dict = medication.dict()
    medication_obj = Medication(**medication_dict)
    await db.medications.insert_one(medication_obj.dict())
    return medication_obj

@api_router.get("/medications/{patient_id}", response_model=List[Medication])
async def get_medications(patient_id: str):
    medications = await db.medications.find({"patient_id": patient_id}).sort("created_at", -1).to_list(100)
    return [Medication(**medication) for medication in medications]

@api_router.put("/medications/{medication_id}", response_model=Medication)
async def update_medication(medication_id: str, update: MedicationUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    
    result = await db.medications.update_one(
        {"id": medication_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Medication not found")
    
    medication = await db.medications.find_one({"id": medication_id})
    return Medication(**medication)

@api_router.delete("/medications/{medication_id}")
async def delete_medication(medication_id: str):
    result = await db.medications.delete_one({"id": medication_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Medication not found")
    return {"message": "Medication deleted successfully"}

# Procedures Routes
@api_router.post("/procedures", response_model=Procedure)
async def create_procedure(procedure: ProcedureCreate):
    procedure_dict = procedure.dict()
    procedure_obj = Procedure(**procedure_dict)
    await db.procedures.insert_one(procedure_obj.dict())
    return procedure_obj

@api_router.get("/procedures/{patient_id}", response_model=List[Procedure])
async def get_procedures(patient_id: str):
    procedures = await db.procedures.find({"patient_id": patient_id}).sort("created_at", -1).to_list(100)
    return [Procedure(**procedure) for procedure in procedures]

@api_router.put("/procedures/{procedure_id}", response_model=Procedure)
async def update_procedure(procedure_id: str, update: ProcedureUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    if update.status == "Completed":
        update_dict["completed_at"] = datetime.utcnow()
    
    result = await db.procedures.update_one(
        {"id": procedure_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Procedure not found")
    
    procedure = await db.procedures.find_one({"id": procedure_id})
    return Procedure(**procedure)

@api_router.delete("/procedures/{procedure_id}")
async def delete_procedure(procedure_id: str):
    result = await db.procedures.delete_one({"id": procedure_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Procedure not found")
    return {"message": "Procedure deleted successfully"}

# Consultation Routes
@api_router.post("/consultations", response_model=Consultation)
async def create_consultation(consultation: ConsultationCreate):
    consultation_dict = consultation.dict()
    consultation_obj = Consultation(**consultation_dict)
    await db.consultations.insert_one(consultation_obj.dict())
    return consultation_obj

@api_router.get("/consultations/{patient_id}", response_model=Optional[Consultation])
async def get_consultation(patient_id: str):
    consultation = await db.consultations.find_one(
        {"patient_id": patient_id},
        sort=[("created_at", -1)]
    )
    if not consultation:
        return None
    return Consultation(**consultation)

@api_router.put("/consultations/{consultation_id}", response_model=Consultation)
async def update_consultation(consultation_id: str, update: ConsultationUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await db.consultations.update_one(
        {"id": consultation_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Consultation not found")
    
    consultation = await db.consultations.find_one({"id": consultation_id})
    return Consultation(**consultation)

# Reports Routes
@api_router.post("/reports", response_model=Report)
async def create_report(report: ReportCreate):
    report_dict = report.dict()
    report_obj = Report(**report_dict)
    await db.reports.insert_one(report_obj.dict())
    return report_obj

@api_router.get("/reports/{patient_id}", response_model=List[Report])
async def get_reports(patient_id: str):
    reports = await db.reports.find({"patient_id": patient_id}).sort("uploaded_at", -1).to_list(100)
    return [Report(**report) for report in reports]

@api_router.delete("/reports/{report_id}")
async def delete_report(report_id: str):
    result = await db.reports.delete_one({"id": report_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"message": "Report deleted successfully"}

# Medical History Routes
@api_router.post("/medical-history", response_model=MedicalHistory)
async def create_medical_history(history: MedicalHistoryCreate):
    # Check if history exists for patient
    existing = await db.medical_history.find_one({"patient_id": history.patient_id})
    if existing:
        # Update existing
        update_dict = history.dict()
        update_dict["updated_at"] = datetime.utcnow()
        await db.medical_history.update_one(
            {"patient_id": history.patient_id},
            {"$set": update_dict}
        )
        updated = await db.medical_history.find_one({"patient_id": history.patient_id})
        return MedicalHistory(**updated)
    
    history_dict = history.dict()
    history_obj = MedicalHistory(**history_dict)
    await db.medical_history.insert_one(history_obj.dict())
    return history_obj

@api_router.get("/medical-history/{patient_id}", response_model=Optional[MedicalHistory])
async def get_medical_history(patient_id: str):
    history = await db.medical_history.find_one({"patient_id": patient_id})
    if not history:
        return None
    return MedicalHistory(**history)

@api_router.put("/medical-history/{patient_id}", response_model=MedicalHistory)
async def update_medical_history(patient_id: str, update: MedicalHistoryUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await db.medical_history.update_one(
        {"patient_id": patient_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Medical history not found")
    
    history = await db.medical_history.find_one({"patient_id": patient_id})
    return MedicalHistory(**history)

# Follow-up Routes
@api_router.post("/followups", response_model=FollowUp)
async def create_followup(followup: FollowUpCreate):
    followup_dict = followup.dict()
    followup_obj = FollowUp(**followup_dict)
    await db.followups.insert_one(followup_obj.dict())
    
    # Update patient status
    await db.patients.update_one(
        {"id": followup.patient_id},
        {"$set": {"status": "Follow-up", "updated_at": datetime.utcnow()}}
    )
    
    return followup_obj

@api_router.get("/followups", response_model=List[FollowUp])
async def get_followups(patient_id: Optional[str] = None, status: Optional[str] = None):
    query = {}
    if patient_id:
        query["patient_id"] = patient_id
    if status:
        query["status"] = status
    
    followups = await db.followups.find(query).sort("scheduled_date", 1).to_list(100)
    return [FollowUp(**followup) for followup in followups]

@api_router.put("/followups/{followup_id}", response_model=FollowUp)
async def update_followup(followup_id: str, update: FollowUpUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    
    result = await db.followups.update_one(
        {"id": followup_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Follow-up not found")
    
    followup = await db.followups.find_one({"id": followup_id})
    return FollowUp(**followup)

# Admission Routes
@api_router.post("/admissions", response_model=Admission)
async def create_admission(admission: AdmissionCreate):
    admission_dict = admission.dict()
    admission_obj = Admission(**admission_dict)
    await db.admissions.insert_one(admission_obj.dict())
    
    # Update patient status
    await db.patients.update_one(
        {"id": admission.patient_id},
        {"$set": {"status": "Admitted", "updated_at": datetime.utcnow()}}
    )
    
    return admission_obj

@api_router.get("/admissions/{patient_id}", response_model=Optional[Admission])
async def get_admission(patient_id: str):
    admission = await db.admissions.find_one(
        {"patient_id": patient_id, "status": "Active"}
    )
    if not admission:
        return None
    return Admission(**admission)

# Device Pairing Routes
@api_router.post("/devices/pair", response_model=DevicePairing)
async def pair_device(pairing: DevicePairingCreate):
    pairing_dict = pairing.dict()
    pairing_obj = DevicePairing(**pairing_dict)
    await db.device_pairings.insert_one(pairing_obj.dict())
    return pairing_obj

@api_router.get("/devices/{patient_id}", response_model=List[DevicePairing])
async def get_paired_devices(patient_id: str):
    pairings = await db.device_pairings.find(
        {"patient_id": patient_id, "status": "Connected"}
    ).to_list(100)
    return [DevicePairing(**pairing) for pairing in pairings]

@api_router.delete("/devices/{pairing_id}")
async def unpair_device(pairing_id: str):
    result = await db.device_pairings.update_one(
        {"id": pairing_id},
        {"$set": {"status": "Disconnected"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Device pairing not found")
    return {"message": "Device unpaired successfully"}

# Discharge Patient
@api_router.post("/patients/{patient_id}/discharge")
async def discharge_patient(patient_id: str):
    result = await db.patients.update_one(
        {"id": patient_id},
        {"$set": {"status": "Completed", "updated_at": datetime.utcnow()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient discharged successfully"}

# Send to Emergency
@api_router.post("/patients/{patient_id}/emergency")
async def send_to_emergency(patient_id: str):
    result = await db.patients.update_one(
        {"id": patient_id},
        {"$set": {"status": "Emergency", "updated_at": datetime.utcnow()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient sent to Emergency"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
