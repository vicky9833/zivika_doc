import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MedicineEntry } from './useConsultationStore';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Visit {
  id: string;
  date: string;
  reason: string;
  recordingMode: 'full-ambient' | 'prescription-only';
  note?: {
    chiefComplaint: string;
    history: string;
    examination: string;
    diagnosis: string;
    advice: string;
    investigations: string;
    followUp: string;
  };
  prescription: MedicineEntry[];
  vitals?: {
    bloodPressure: string;
    pulse: string;
    temperature: string;
    weight: string;
    spo2: string;
  };
  consultationFee?: number;
  paymentMode?: 'cash' | 'upi';
}

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  phone: string;
  abhaId?: string;
  createdAt: string;
  visits: Visit[];
}

// ── Demo data ─────────────────────────────────────────────────────────────────

function mid(n: number) {
  return `demo-med-${n}`;
}

const DEMO_PATIENTS: PatientRecord[] = [
  {
    id: 'p-demo-001',
    name: 'Rajesh Kumar',
    age: 52,
    gender: 'M',
    phone: '9876543210',
    createdAt: '2025-11-10T09:00:00.000Z',
    visits: [
      {
        id: 'v-001-a',
        date: '2026-03-12T10:30:00.000Z',
        reason: 'Hypertension follow-up',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Hypertension review — BP not well controlled at home',
          history:
            'Known hypertensive for 5 years. On Tab. Amlodipine 5mg OD and Tab. Telmisartan 40mg OD. Home BP readings 155–165/95–100. Complains of occasional headache in mornings.',
          examination:
            'BP: 162/98 mmHg (right arm sitting). Pulse 78/min regular. No pedal edema. No papilledema. JVP normal. Heart sounds normal.',
          diagnosis: 'Stage 2 Essential Hypertension — inadequately controlled',
          advice:
            'Strict DASH diet. Salt restriction to <5g/day. 30-min walk daily. Avoid stress.',
          investigations: 'ECG, urine routine, serum creatinine, electrolytes',
          followUp: '1 month',
        },
        prescription: [
          { id: mid(1), name: 'Tab. Amlodipine', dosage: '10mg', frequency: 'OD', duration: '30 days', instructions: 'Morning' },
          { id: mid(2), name: 'Tab. Telmisartan', dosage: '40mg', frequency: 'OD', duration: '30 days', instructions: 'Morning' },
          { id: mid(3), name: 'Tab. Aspirin', dosage: '75mg', frequency: 'OD', duration: '30 days', instructions: 'After breakfast' },
        ],
        vitals: { bloodPressure: '162/98', pulse: '78', temperature: '98.4', weight: '81', spo2: '98' },
        consultationFee: 500,
        paymentMode: 'cash',
      },
      {
        id: 'v-001-b',
        date: '2026-04-08T11:00:00.000Z',
        reason: 'Fever with body ache',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'High-grade fever for 2 days with generalised body ache',
          history:
            'Fever since 2 days, up to 103°F at night, with generalised body ache and headache. No loose motion or vomiting. Appetite reduced.',
          examination:
            'Temp: 102.6°F, PR: 102/min. Throat congested. Chest: bilateral air entry clear, no added sounds. Abdomen soft.',
          diagnosis: 'Acute Viral Upper Respiratory Infection',
          advice: 'Warm fluids, rest, steam inhalation twice daily.',
          investigations: 'CBC — if fever persists beyond 3 days',
          followUp: '3 days',
        },
        prescription: [
          { id: mid(4), name: 'Tab. Dolo 650', dosage: '650mg', frequency: 'TDS', duration: '3 days', instructions: 'After food' },
          { id: mid(5), name: 'Tab. Cetirizine', dosage: '10mg', frequency: 'OD', duration: '5 days', instructions: 'At bedtime' },
          { id: mid(6), name: 'Syp. Ambrodil-S', dosage: '10ml', frequency: 'BD', duration: '5 days', instructions: 'After food' },
        ],
        vitals: { bloodPressure: '138/88', pulse: '102', temperature: '102.6', weight: '80', spo2: '97' },
        consultationFee: 500,
        paymentMode: 'upi',
      },
    ],
  },
  {
    id: 'p-demo-002',
    name: 'Priya Sharma',
    age: 34,
    gender: 'F',
    phone: '8765432109',
    createdAt: '2025-08-20T09:00:00.000Z',
    visits: [
      {
        id: 'v-002-a',
        date: '2025-10-15T10:00:00.000Z',
        reason: 'Thyroid — follow-up',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Hypothyroidism follow-up with TSH report',
          history:
            'Known hypothyroid for 2 years. On Tab. Eltroxin 50mcg OD. TSH last month: 9.2 mIU/L (above normal). Complaining of fatigue, hair fall, weight gain.',
          examination: 'BP: 110/70, PR: 68/min. No goitre visible or palpable. Skin mildly dry. Ankle reflexes slightly slow.',
          diagnosis: 'Hypothyroidism — subclinical to overt. TSH elevated. Dose inadequate.',
          advice: 'Take Eltroxin empty stomach 30 min before food, with water only. Avoid soy, calcium supplements within 4 hours.',
          investigations: 'Repeat TSH after 6 weeks',
          followUp: '6 weeks',
        },
        prescription: [
          { id: mid(7), name: 'Tab. Eltroxin (Levothyroxine)', dosage: '75mcg', frequency: 'OD', duration: '42 days', instructions: 'Empty stomach, 30 min before breakfast' },
        ],
        vitals: { bloodPressure: '110/70', pulse: '68', temperature: '98.2', weight: '64', spo2: '99' },
        consultationFee: 500,
        paymentMode: 'cash',
      },
      {
        id: 'v-002-b',
        date: '2025-12-01T10:00:00.000Z',
        reason: 'Thyroid — TSH recheck 6 weeks',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Hypothyroid follow-up — TSH recheck after dose revision',
          history:
            'Dose revised to 75mcg 6 weeks ago. TSH today: 4.1 mIU/L — improving but slightly above ideal range of 1–3. Fatigue better. Hair fall reduced. Weight stable.',
          examination: 'BP: 112/72, PR: 70/min. General condition improved. No goitre.',
          diagnosis: 'Hypothyroidism — improving, TSH still slightly above target. Continue same dose.',
          advice: 'Good progress. Continue same dose. Recheck TSH in 3 months.',
          investigations: 'TSH, T3, T4 after 3 months',
          followUp: '3 months',
        },
        prescription: [
          { id: mid(8), name: 'Tab. Eltroxin (Levothyroxine)', dosage: '75mcg', frequency: 'OD', duration: '90 days', instructions: 'Empty stomach, 30 min before breakfast' },
        ],
        vitals: { bloodPressure: '112/72', pulse: '70', temperature: '98.4', weight: '63', spo2: '99' },
        consultationFee: 500,
        paymentMode: 'cash',
      },
      {
        id: 'v-002-c',
        date: '2026-03-05T10:00:00.000Z',
        reason: 'Thyroid — 3-month recheck',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Hypothyroid 3-month follow-up — TSH now normal',
          history:
            'TSH today: 2.1 mIU/L — well controlled! Feeling much better. Energy levels normal. Hair fall stopped. No symptoms of either hypo or hyperthyroid.',
          examination: 'BP: 114/74, PR: 74/min. Normal examination.',
          diagnosis: 'Hypothyroidism — well controlled on current dose. TSH 2.1 mIU/L (target range).',
          advice: 'Excellent compliance. Continue same dose. Recheck annually or if symptoms. No dietary changes needed.',
          investigations: 'Annual TSH. Lipid profile annually.',
          followUp: '6 months',
        },
        prescription: [
          { id: mid(9), name: 'Tab. Eltroxin (Levothyroxine)', dosage: '75mcg', frequency: 'OD', duration: '180 days', instructions: 'Empty stomach, 30 min before breakfast' },
        ],
        vitals: { bloodPressure: '114/74', pulse: '74', temperature: '98.6', weight: '62', spo2: '99' },
        consultationFee: 500,
        paymentMode: 'upi',
      },
    ],
  },
  {
    id: 'p-demo-003',
    name: 'Mohammed Irfan',
    age: 28,
    gender: 'M',
    phone: '7654321098',
    createdAt: '2026-01-15T09:00:00.000Z',
    visits: [
      {
        id: 'v-003-a',
        date: '2026-01-15T12:00:00.000Z',
        reason: 'General checkup',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Annual health checkup — no specific complaints',
          history:
            'No significant medical history. Non-smoker, non-alcoholic. Active lifestyle. Family history: father has type 2 diabetes. Wants a general screening done.',
          examination:
            'BP: 118/76, PR: 72/min regular. Wt: 68 kg. BMI 22.4. No organomegaly. General examination normal.',
          diagnosis: 'Healthy adult — screening done. Mild risk for diabetes (family history).',
          advice: 'Healthy weight, continue active lifestyle. Annual fasting sugar check. Low refined sugar diet given family history of DM.',
          investigations: 'FBS, CBC, LFT, RFT, Lipid Profile, urine routine',
          followUp: '1 year',
        },
        prescription: [
          { id: mid(10), name: 'Tab. Vitamin D3', dosage: '60,000 IU', frequency: 'Once a week', duration: '8 weeks', instructions: 'After food with milk' },
          { id: mid(11), name: 'Tab. Multivitamin', dosage: '1 tab', frequency: 'OD', duration: '30 days', instructions: 'After breakfast' },
        ],
        vitals: { bloodPressure: '118/76', pulse: '72', temperature: '98.6', weight: '68', spo2: '99' },
        consultationFee: 500,
        paymentMode: 'upi',
      },
    ],
  },
  {
    id: 'p-demo-004',
    name: 'Sunita Devi',
    age: 45,
    gender: 'F',
    phone: '6543210987',
    createdAt: '2025-09-03T09:00:00.000Z',
    visits: [
      {
        id: 'v-004-a',
        date: '2025-09-03T11:30:00.000Z',
        reason: 'Skin allergy and itching',
        recordingMode: 'full-ambient',
        note: {
          chiefComplaint: 'Generalised urticaria and intense itching since 3 days',
          history:
            'Progressive itchy raised wheals all over arms, abdomen, and back since 3 days. History of using a new washing powder 4 days ago. No fever. Itching worse at night.',
          examination:
            'Multiple erythematous wheals over bilateral arms, trunk. Dermographism++. No angioedema. Vitals stable, BP 124/80.',
          diagnosis: 'Acute Urticaria — contact allergic aetiology (new detergent)',
          advice: 'Discontinue new detergent. Cotton clothes. Cold compress for relief. Avoid eggs, sea food during episode.',
          investigations: 'CBC — if not resolving in 1 week',
          followUp: '7 days',
        },
        prescription: [
          { id: mid(12), name: 'Tab. Levocetirizine', dosage: '5mg', frequency: 'OD', duration: '7 days', instructions: 'At bedtime' },
          { id: mid(13), name: 'Tab. Montelukast', dosage: '10mg', frequency: 'OD', duration: '7 days', instructions: 'At bedtime' },
          { id: mid(14), name: 'Calamine Lotion', dosage: 'Apply locally', frequency: 'BD', duration: '7 days', instructions: 'After bath on affected areas' },
        ],
        vitals: { bloodPressure: '124/80', pulse: '80', temperature: '98.4', weight: '67', spo2: '98' },
        consultationFee: 500,
        paymentMode: 'cash',
      },
    ],
  },
];

// ── Store interface ───────────────────────────────────────────────────────────

interface PatientStore {
  patients: PatientRecord[];
  addPatient: (patient: PatientRecord) => void;
  addVisit: (patientId: string, visit: Visit) => void;
  updatePatient: (patientId: string, updates: Partial<Omit<PatientRecord, 'id' | 'visits'>>) => void;
  getPatient: (id: string) => PatientRecord | undefined;
  searchPatients: (query: string) => PatientRecord[];
  getAllPatients: () => PatientRecord[];
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const usePatientStore = create<PatientStore>()(
  persist(
    (set, get) => ({
      patients: DEMO_PATIENTS,

      addPatient: (patient) =>
        set((state) => ({ patients: [...state.patients, patient] })),

      addVisit: (patientId, visit) =>
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId ? { ...p, visits: [...p.visits, visit] } : p
          ),
        })),

      updatePatient: (patientId, updates) =>
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId ? { ...p, ...updates } : p
          ),
        })),

      getPatient: (id) => get().patients.find((p) => p.id === id),

      searchPatients: (query) => {
        if (!query.trim()) return get().patients;
        const q = query.toLowerCase().trim();
        return get().patients.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.phone.includes(q)
        );
      },

      getAllPatients: () => get().patients,
    }),
    { name: 'zivika-patients' }
  )
);
