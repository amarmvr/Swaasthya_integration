from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, BeforeValidator
from typing import List, Optional, Annotated
import uuid
from datetime import datetime, timezone
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- ObjectId serialization helper ---
def coerce_object_id(v):
    return str(v) if isinstance(v, ObjectId) else v

PyObjectId = Annotated[str, BeforeValidator(coerce_object_id)]

# --- Triage Models ---
class TriageAssessmentInput(BaseModel):
    patient_name: str
    age: int
    gender: str
    patient_id: Optional[str] = None
    chief_complaint: str
    blood_pressure: str = "120/80"
    pulse: float = 80
    respiratory_rate: float = 16
    temperature: float = 98.6
    spo2: float = 98
    pain_score: int = 0
    consciousness: str = "Alert"
    emergency_symptoms: List[str] = []
    assessed_by: str = "Dr. Nikita"

class TriagePatient(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_name: str
    age: int
    gender: str
    patient_id: str
    chief_complaint: str
    blood_pressure: str
    pulse: float
    respiratory_rate: float
    temperature: float
    spo2: float
    pain_score: int
    consciousness: str
    emergency_symptoms: List[str]
    zone: str
    zone_label: str
    acuity_reasons: List[str]
    assessed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    assessed_by: str
    status: str = "waiting"

# --- Zone Calculation ---
def calculate_triage_zone(data: TriageAssessmentInput):
    score = 0
    reasons = []
    symptoms = data.emergency_symptoms

    if 'chest_pain' in symptoms:
        score += 2
        reasons.append("Chest pain")
    if 'severe_bleeding' in symptoms:
        score += 3
        reasons.append("Severe bleeding")
    if 'breathlessness' in symptoms:
        score += 2
        reasons.append("Breathlessness")
    if 'trauma' in symptoms:
        score += 1
        reasons.append("Trauma")
    if 'stroke_symptoms' in symptoms:
        score += 4
        reasons.append("Stroke symptoms")
    if 'chest_pain' in symptoms and 'breathlessness' in symptoms:
        score += 3
        reasons.append("Chest pain + Breathlessness")

    try:
        if data.spo2 < 90:
            score += 5
            reasons.append(f"Critical SpO2: {data.spo2}%")
        elif data.spo2 < 95:
            score += 2
            reasons.append(f"Low SpO2: {data.spo2}%")
    except Exception:
        pass

    try:
        if data.pulse > 130 or data.pulse < 40:
            score += 3
            reasons.append(f"Abnormal pulse: {data.pulse}/min")
        elif data.pulse > 100 or data.pulse < 55:
            score += 1
    except Exception:
        pass

    try:
        if data.temperature > 104 or data.temperature < 95:
            score += 3
            reasons.append(f"Critical temperature: {data.temperature}°F")
        elif data.temperature > 101 or data.temperature < 97:
            score += 1
    except Exception:
        pass

    try:
        bp_parts = str(data.blood_pressure).split('/')
        bp_sys = int(bp_parts[0])
        if bp_sys > 180 or bp_sys < 80:
            score += 3
            reasons.append(f"Critical BP: {data.blood_pressure}")
        elif bp_sys > 160 or bp_sys < 90:
            score += 1
    except Exception:
        pass

    try:
        if data.respiratory_rate > 30 or data.respiratory_rate < 8:
            score += 3
            reasons.append(f"Critical resp rate: {data.respiratory_rate}/min")
        elif data.respiratory_rate > 20 or data.respiratory_rate < 12:
            score += 1
    except Exception:
        pass

    if data.pain_score >= 8:
        score += 3
        reasons.append(f"Severe pain: {data.pain_score}/10")
    elif data.pain_score >= 4:
        score += 1

    if data.consciousness in ['Unconscious', 'Unresponsive']:
        score += 10
        reasons.append("Unresponsive/Unconscious")
    elif data.consciousness in ['Confused', 'Drowsy']:
        score += 3
        reasons.append("Altered consciousness")

    if score >= 6:
        return 'RED', 'Critical', reasons if reasons else ['Multiple critical indicators']
    elif score >= 2:
        return 'YELLOW', 'Urgent', reasons if reasons else ['Moderate symptoms']
    else:
        return 'GREEN', 'Stable', reasons if reasons else ['Stable vitals']

# --- Routes ---
@api_router.get("/")
async def root():
    return {"message": "Swaasthya Triage API"}

@api_router.get("/triage/stats")
async def get_triage_stats():
    red = await db.triage_patients.count_documents({"zone": "RED", "status": "waiting"})
    yellow = await db.triage_patients.count_documents({"zone": "YELLOW", "status": "waiting"})
    green = await db.triage_patients.count_documents({"zone": "GREEN", "status": "waiting"})
    total = await db.triage_patients.count_documents({})
    return {"red": red, "yellow": yellow, "green": green, "total": total}

@api_router.get("/triage/recent-activity")
async def get_recent_activity():
    patients = await db.triage_patients.find({}).sort("assessed_at", -1).limit(8).to_list(8)
    result = []
    for p in patients:
        p.pop('_id', None)
        result.append(p)
    return result

@api_router.get("/triage/queue")
async def get_triage_queue():
    patients = await db.triage_patients.find({"status": "waiting"}).sort("assessed_at", -1).to_list(50)
    result = []
    for p in patients:
        p.pop('_id', None)
        result.append(p)
    return result

@api_router.post("/triage/assess")
async def assess_patient(data: TriageAssessmentInput):
    if not data.patient_id:
        now = datetime.now(timezone.utc)
        data.patient_id = f"TRG-{now.strftime('%Y%m%d')}-{str(uuid.uuid4())[:4].upper()}"

    zone, zone_label, reasons = calculate_triage_zone(data)

    patient = TriagePatient(
        patient_name=data.patient_name,
        age=data.age,
        gender=data.gender,
        patient_id=data.patient_id,
        chief_complaint=data.chief_complaint,
        blood_pressure=data.blood_pressure,
        pulse=data.pulse,
        respiratory_rate=data.respiratory_rate,
        temperature=data.temperature,
        spo2=data.spo2,
        pain_score=data.pain_score,
        consciousness=data.consciousness,
        emergency_symptoms=data.emergency_symptoms,
        zone=zone,
        zone_label=zone_label,
        acuity_reasons=reasons,
        assessed_by=data.assessed_by,
    )

    await db.triage_patients.insert_one(patient.dict())
    return patient.dict()

@api_router.put("/triage/patient/{patient_id}/send-to-emergency")
async def send_to_emergency(patient_id: str):
    await db.triage_patients.update_one(
        {"patient_id": patient_id},
        {"$set": {"status": "sent_to_emergency"}}
    )
    return {"message": f"Patient {patient_id} sent to Emergency module"}

# Status check routes
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

@api_router.post("/status")
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status")
async def get_status_checks():
    checks = await db.status_checks.find().to_list(1000)
    result = []
    for c in checks:
        c.pop('_id', None)
        result.append(c)
    return result

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

async def seed_demo_data():
    count = await db.triage_patients.count_documents({})
    if count > 0:
        return
    demo_patients = [
        {
            "id": str(uuid.uuid4()), "patient_name": "Rajesh Kumar", "age": 58, "gender": "Male",
            "patient_id": "TRG-20250301-A1B2", "chief_complaint": "Chest pain with breathlessness",
            "blood_pressure": "180/110", "pulse": 118, "respiratory_rate": 26, "temperature": 99.2,
            "spo2": 88, "pain_score": 9, "consciousness": "Alert",
            "emergency_symptoms": ["chest_pain", "breathlessness"],
            "zone": "RED", "zone_label": "Critical",
            "acuity_reasons": ["Chest pain + Breathlessness", "Critical SpO2: 88%", "Severe pain: 9/10"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Priya Sharma", "age": 34, "gender": "Female",
            "patient_id": "TRG-20250301-C3D4", "chief_complaint": "High fever and severe headache",
            "blood_pressure": "145/95", "pulse": 104, "respiratory_rate": 22, "temperature": 103.5,
            "spo2": 94, "pain_score": 7, "consciousness": "Alert",
            "emergency_symptoms": [],
            "zone": "YELLOW", "zone_label": "Urgent",
            "acuity_reasons": ["Low SpO2: 94%", "Abnormal pulse", "High temperature"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Anjali Mehta", "age": 45, "gender": "Female",
            "patient_id": "TRG-20250301-E5F6", "chief_complaint": "Mild abdominal pain",
            "blood_pressure": "128/82", "pulse": 78, "respiratory_rate": 16, "temperature": 98.8,
            "spo2": 98, "pain_score": 3, "consciousness": "Alert",
            "emergency_symptoms": [],
            "zone": "GREEN", "zone_label": "Stable",
            "acuity_reasons": ["Stable vitals"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Mohammed Ali", "age": 67, "gender": "Male",
            "patient_id": "TRG-20250301-G7H8", "chief_complaint": "Stroke symptoms - facial droop",
            "blood_pressure": "190/120", "pulse": 95, "respiratory_rate": 20, "temperature": 98.6,
            "spo2": 92, "pain_score": 6, "consciousness": "Confused",
            "emergency_symptoms": ["stroke_symptoms"],
            "zone": "RED", "zone_label": "Critical",
            "acuity_reasons": ["Stroke symptoms", "Critical BP: 190/120", "Altered consciousness"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Sunita Patel", "age": 28, "gender": "Female",
            "patient_id": "TRG-20250301-I9J0", "chief_complaint": "Sprained ankle",
            "blood_pressure": "118/76", "pulse": 72, "respiratory_rate": 14, "temperature": 98.4,
            "spo2": 99, "pain_score": 4, "consciousness": "Alert",
            "emergency_symptoms": ["trauma"],
            "zone": "GREEN", "zone_label": "Stable",
            "acuity_reasons": ["Trauma", "Stable vitals"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Vikram Singh", "age": 52, "gender": "Male",
            "patient_id": "TRG-20250301-K1L2", "chief_complaint": "Severe allergic reaction",
            "blood_pressure": "95/60", "pulse": 128, "respiratory_rate": 28, "temperature": 99.8,
            "spo2": 91, "pain_score": 8, "consciousness": "Alert",
            "emergency_symptoms": ["breathlessness"],
            "zone": "YELLOW", "zone_label": "Urgent",
            "acuity_reasons": ["Breathlessness", "Low SpO2: 91%", "Abnormal pulse: 128/min"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
        {
            "id": str(uuid.uuid4()), "patient_name": "Lakshmi Devi", "age": 39, "gender": "Female",
            "patient_id": "TRG-20250301-M3N4", "chief_complaint": "Nausea and vomiting",
            "blood_pressure": "122/80", "pulse": 85, "respiratory_rate": 16, "temperature": 100.2,
            "spo2": 97, "pain_score": 2, "consciousness": "Alert",
            "emergency_symptoms": [],
            "zone": "GREEN", "zone_label": "Stable",
            "acuity_reasons": ["Stable vitals"],
            "assessed_at": datetime.now(timezone.utc), "assessed_by": "Dr. Nikita", "status": "waiting"
        },
    ]
    await db.triage_patients.insert_many(demo_patients)
    logger.info(f"Seeded {len(demo_patients)} demo triage patients")

@app.on_event("startup")
async def startup_event():
    await seed_demo_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
