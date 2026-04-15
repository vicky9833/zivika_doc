import { create } from 'zustand';

export interface MedicineEntry {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface GeneratedNote {
  chiefComplaint: string;
  history: string;
  examination: string;
  diagnosis: string;
  treatment: MedicineEntry[];
  advice: string;
  followUp: string;
  investigations: string;
}

export interface Vitals {
  bloodPressure: string;
  pulse: string;
  temperature: string;
  weight: string;
  spo2: string;
}

export interface ConsultationState {
  isActive: boolean;
  patientId: string | null;
  patientName: string;
  patientAge: number;
  patientGender: 'M' | 'F' | 'Other';
  reason: string;
  recordingMode: 'full-ambient' | 'prescription-only';
  recordingStatus: 'idle' | 'recording' | 'paused' | 'processing' | 'completed';
  startTime: string | null;
  duration: number;
  transcript: string;
  generatedNote: GeneratedNote | null;
  vitals: Vitals;
}

// ── Dummy note generator ───────────────────────────────────────────────────────

function mid(num: number): string {
  return `med-${Date.now()}-${num}`;
}

function generateNote(reason: string): GeneratedNote {
  const r = reason.toLowerCase();

  // Fever / body ache / viral
  if (r.includes('fever') || r.includes('body ache') || r.includes('viral') || r.includes('bukhar')) {
    return {
      chiefComplaint: 'Fever with body ache for 3 days',
      history:
        'Patient reports high-grade fever for 3 days, worse at night. Associated with generalized body ache and headache. No vomiting or loose stools. No urinary complaints. Appetite reduced.',
      examination:
        'Temp: 101.2°F, PR: 98/min. Throat congested, tonsils not enlarged. Chest: bilateral air entry clear, no wheeze or crepitation. Abdomen soft, non-tender.',
      diagnosis: 'Acute Viral Upper Respiratory Infection',
      treatment: [
        { id: mid(1), name: 'Tab. Dolo 650', dosage: '650 mg', frequency: 'TDS', duration: '3 days', instructions: 'After food' },
        { id: mid(2), name: 'Tab. Cetirizine', dosage: '10 mg', frequency: 'OD', duration: '5 days', instructions: 'At bedtime' },
        { id: mid(3), name: 'Syp. Ambrodil-S', dosage: '10 ml', frequency: 'BD', duration: '5 days', instructions: 'After food' },
        { id: mid(4), name: 'Tab. Pantoprazole', dosage: '40 mg', frequency: 'OD', duration: '5 days', instructions: 'Before breakfast' },
      ],
      advice:
        'Drink plenty of warm fluids. Rest for 2–3 days. Steam inhalation twice daily. Avoid cold beverages. Sponging for fever above 102°F.',
      followUp: '3 days',
      investigations: 'CBC, ESR if fever persists beyond 3 days',
    };
  }

  // Diabetes / sugar
  if (r.includes('diabet') || r.includes('sugar') || r.includes('blood sugar') || r.includes('glucose')) {
    return {
      chiefComplaint: 'Diabetes mellitus review — uncontrolled blood sugar levels',
      history:
        'Patient is a known case of Type 2 Diabetes Mellitus for 8 years. Currently on Tab. Metformin 500mg BD. Fasting sugar 180 mg/dL, PP sugar 240 mg/dL. Complains of increased thirst and frequency of urination. Mild tingling sensation in both feet at night.',
      examination:
        'BP: 138/88 mmHg, Pulse: 80/min, Weight: 78 kg. No pallor or pedal edema. Peripheral pulses present. Monofilament test: mildly reduced sensation in both feet.',
      diagnosis: 'Type 2 Diabetes Mellitus — Uncontrolled. Peripheral neuropathy — early.',
      treatment: [
        { id: mid(1), name: 'Tab. Metformin 1g', dosage: '1000 mg', frequency: 'BD', duration: '30 days', instructions: 'After meals' },
        { id: mid(2), name: 'Tab. Glimepiride', dosage: '1 mg', frequency: 'OD', duration: '30 days', instructions: 'Before breakfast' },
        { id: mid(3), name: 'Tab. Methylcobalamin', dosage: '500 mcg', frequency: 'BD', duration: '30 days', instructions: 'After food' },
        { id: mid(4), name: 'Tab. Telmisartan', dosage: '40 mg', frequency: 'OD', duration: '30 days', instructions: 'Morning' },
      ],
      advice:
        'Low glycemic diet strictly. Regular 30-minute walk. Avoid sugar, maida, rice in excess. Regular blood sugar monitoring at home. Foot care — inspect daily, avoid barefoot walking.',
      followUp: '1 month',
      investigations: 'HbA1c, FBS, PPBS, urine microalbumin, lipid profile, serum creatinine',
    };
  }

  // Skin rash / allergy / urticaria
  if (r.includes('rash') || r.includes('skin') || r.includes('itch') || r.includes('allerg') || r.includes('urticaria')) {
    return {
      chiefComplaint: 'Generalized urticaria / skin rash for 4–5 days',
      history:
        'Patient presents with itchy raised wheals over both arms and trunk for 4–5 days, spreading progressively. History of using a new soap / detergent product one week ago. No fever. No joint pain. No breathlessness. Itching worse at night.',
      examination:
        'Multiple erythematous wheals over bilateral arms, trunk and upper back. No angioedema. No mucosal involvement. Dermographism positive. Vitals stable.',
      diagnosis: 'Acute Urticaria — likely contact/allergic etiology',
      treatment: [
        { id: mid(1), name: 'Tab. Levocetirizine', dosage: '5 mg', frequency: 'OD', duration: '7 days', instructions: 'At bedtime' },
        { id: mid(2), name: 'Tab. Montelukast', dosage: '10 mg', frequency: 'OD', duration: '7 days', instructions: 'At bedtime' },
        { id: mid(3), name: 'Calamine Lotion', dosage: 'Apply locally', frequency: 'BD', duration: '7 days', instructions: 'On affected areas after bath' },
        { id: mid(4), name: 'Tab. Pantoprazole', dosage: '40 mg', frequency: 'OD', duration: '5 days', instructions: 'Before breakfast' },
      ],
      advice:
        'Discontinue new soap/detergent immediately. Wear loose cotton clothing. Avoid scratching — use cold compress for relief. Avoid eggs, sea food, brinjal during episode. No hot water bath.',
      followUp: '7 days',
      investigations: 'CBC, IgE levels if not resolving in 1 week',
    };
  }

  // Cold / cough / respiratory
  if (r.includes('cold') || r.includes('cough') || r.includes('throat') || r.includes('respiratory')) {
    return {
      chiefComplaint: 'Cold, cough and sore throat for 5 days',
      history:
        'Patient presents with running nose, sneezing, dry cough and sore throat for 5 days. Low-grade fever on day 1–2, not present now. Mild congestion in ears. No breathlessness. Not eating properly.',
      examination:
        'Temp: 98.6°F, PR: 82/min. Nasal mucosa congested, clear discharge. Throat: posterior pharyngeal wall congested. Tonsils grade I, not inflamed. Chest clear. No lymphadenopathy.',
      diagnosis: 'Acute Viral Rhinopharyngitis (Common Cold)',
      treatment: [
        { id: mid(1), name: 'Tab. Cetirizine', dosage: '10 mg', frequency: 'OD', duration: '5 days', instructions: 'At bedtime' },
        { id: mid(2), name: 'Tab. Dextromethorphan + Guaifenesin', dosage: '1 tab', frequency: 'TDS', duration: '5 days', instructions: 'After food' },
        { id: mid(3), name: 'Nasal Drop (Xylometazoline 0.05%)', dosage: '2 drops each nostril', frequency: 'BD', duration: '3 days', instructions: 'Do not use beyond 3 days' },
        { id: mid(4), name: 'Tab. Paracetamol 500', dosage: '500 mg', frequency: 'SOS', duration: '3 days', instructions: 'Only if fever or severe throat pain' },
      ],
      advice:
        'Steam inhalation 3x daily. Warm saline gargles BD. Warm water with honey for throat. Rest adequately. Avoid cold drinks and ice cream. Increase fluid intake.',
      followUp: '5 days if not better',
      investigations: 'Not required at present. Throat swab if streptococcal tonsillitis suspected.',
    };
  }

  // Chest pain
  if (r.includes('chest') || r.includes('cardiac') || r.includes('heart') || r.includes('breathless')) {
    return {
      chiefComplaint: 'Chest pain on exertion — evaluation',
      history:
        'Patient complains of central chest tightness on walking and climbing stairs for the past 2 weeks. Pain radiates to left shoulder. Lasts 3–5 minutes, relieved on rest. No chest pain at rest. Associated with mild breathlessness. No syncope. Known hypertensive for 5 years.',
      examination:
        'BP: 148/94 mmHg, PR: 88/min, RR: 18/min. No pallor, no cyanosis, no pedal edema. JVP normal. Heart sounds S1 S2 heard, no murmurs. Chest: bilateral air entry clear.',
      diagnosis: 'Stable Angina — likely atherosclerotic coronary artery disease. Needs urgent workup.',
      treatment: [
        { id: mid(1), name: 'Tab. Aspirin (Ecosprin)', dosage: '150 mg', frequency: 'OD', duration: '30 days', instructions: 'After food' },
        { id: mid(2), name: 'Tab. Atorvastatin', dosage: '40 mg', frequency: 'OD', duration: '30 days', instructions: 'At bedtime' },
        { id: mid(3), name: 'Tab. Metoprolol', dosage: '25 mg', frequency: 'BD', duration: '30 days', instructions: 'After food' },
        { id: mid(4), name: 'Nitroglycerine Spray (SOS)', dosage: '1 puff sublingual', frequency: 'SOS', duration: 'As needed', instructions: 'Use during chest pain episode, sit down before using' },
      ],
      advice:
        'Do NOT exert yourself. No heavy physical activity until workup complete. If chest pain at rest: go to emergency immediately. Strict BP and lipid control. Low fat diet.',
      followUp: '3 days (after investigation reports)',
      investigations: 'URGENT: ECG, Echo 2D, Treadmill Test (TMT), CBC, Lipid Profile, HbA1c, Serum Creatinine, CXR PA view',
    };
  }

  // BP / hypertension
  if (r.includes('blood pressure') || r.includes('bp') || r.includes('hypertens')) {
    return {
      chiefComplaint: 'Hypertension review and checkup',
      history:
        'Patient is a known hypertensive for 3 years. Home BP readings: 150–160/90–100 consistently. Currently on Tab. Amlodipine 5mg OD. Denies headache, palpitations or visual disturbances. Good compliance with medicines.',
      examination:
        'BP: 158/96 mmHg (right arm, sitting), 155/94 (repeat). PR: 76/min regular. No papilledema. No cardiac murmurs. No pedal edema.',
      diagnosis: 'Essential Hypertension — Stage 2, inadequately controlled on current regimen',
      treatment: [
        { id: mid(1), name: 'Tab. Amlodipine', dosage: '10 mg', frequency: 'OD', duration: '30 days', instructions: 'Morning' },
        { id: mid(2), name: 'Tab. Telmisartan', dosage: '40 mg', frequency: 'OD', duration: '30 days', instructions: 'Morning' },
        { id: mid(3), name: 'Tab. Aspirin', dosage: '75 mg', frequency: 'OD', duration: '30 days', instructions: 'After breakfast' },
      ],
      advice:
        'DASH diet: reduce salt to <5g/day, increase fruits and vegetables. 30 min walk daily. No smoking or alcohol. Home BP monitoring daily morning and evening log. Reduce stress.',
      followUp: '2 weeks',
      investigations: 'ECG, echo 2D, urine routine, serum creatinine, electrolytes, lipid profile',
    };
  }

  // Default general consultation
  return {
    chiefComplaint: `${reason || 'General consultation'}`,
    history:
      'Patient presents with the above complaint. Detailed history taken. Duration of symptoms noted. No significant past medical history. No known drug allergies. No recent hospitalizations.',
    examination:
      'Patient alert and cooperative. Vitals stable. General examination normal. Systemic examination: CVS, RS, Abdomen — within normal limits.',
    diagnosis: 'Requires further evaluation — provisional diagnosis pending investigations',
    treatment: [
      { id: mid(1), name: 'Tab. Paracetamol 500', dosage: '500 mg', frequency: 'TDS if needed', duration: '3 days', instructions: 'After food' },
      { id: mid(2), name: 'Tab. Pantoprazole', dosage: '40 mg', frequency: 'OD', duration: '5 days', instructions: 'Before breakfast' },
    ],
    advice: 'Follow up as advised. Report if symptoms worsen. Maintain adequate hydration and rest.',
    followUp: '7 days',
    investigations: 'CBC, ESR, CRP, urine routine',
  };
}

// ── Transcript data ───────────────────────────────────────────────────────────

export function getTranscriptLines(reason: string): string[] {
  const r = reason.toLowerCase();

  if (r.includes('fever') || r.includes('body ache') || r.includes('bukhar')) {
    return [
      'Patient: Doctor sahab, 3 din se bahut bukhaar hai, badan bhi dard kar raha hai.',
      'Doctor: Hmm... sar dard bhi hai? Koi aur symptoms?',
      'Patient: Haan, sar dard bhi hai. Raat ko bukhaar zyada ho jaata hai, 101–102 tak.',
      'Doctor: Qay ya daast toh nahi ho raha?',
      'Patient: Nahi, woh nahi hai. Bas bhook bilkul nahi lag rahi.',
      'Doctor: Okay. Let me check your throat... throat mein thoda congestion dikh raha hai.',
      'Doctor: Chest sunn raha hoon... bilateral air entry clear hai. Koi wheeze nahi.',
      'Patient: Doctor, kuch serious toh nahi hai na?',
      'Doctor: Nahi, viral upper respiratory infection lag raha hai. 3 din mein theek ho jaayega.',
      'Doctor: Main paracetamol, cetirizine aur cough syrup likh raha hoon. Geela kapda laga lena agar bukhaar 102 se zyada ho.',
    ];
  }

  if (r.includes('diabet') || r.includes('sugar') || r.includes('glucose')) {
    return [
      'Doctor: Aaj sugar check karaya tha? Kya readings aayi?',
      'Patient: Haan doctor, fasting mein 180 tha, aur khane ke 2 ghante baad 240 ke upar tha.',
      'Doctor: Kitne saal se hai diabetes?',
      'Patient: 8 saal ho gaye hain. Metformin le raha hoon, 500mg subah aur raat.',
      'Doctor: Paon mein koi jhanjhanahat ya sunn ho jaana?',
      'Patient: Haan, raat ko paon mein jhanjhanahat hoti hai kabhi kabhi.',
      'Doctor: Aankh check karwaya pichle saal?',
      'Patient: Nahi, nahi karwaya.',
      'Doctor: Okay. Dose badhaani padegi. Main Glimepiride add kar raha hoon aur neuropathy ke liye Methylcobalamin bhi.',
      'Doctor: Monthly HbA1c track karo. Low glycemic diet follow karo strictly.',
    ];
  }

  if (r.includes('rash') || r.includes('skin') || r.includes('itch')) {
    return [
      'Doctor: Yeh rash kab se hai aur kahan se shuru hua?',
      'Patient: 4-5 din se hai doctor, pehle haath pe tha, ab poore body pe fail raha hai.',
      'Doctor: Kuch naya khaya tha ya naya soap ya detergent use kiya?',
      'Patient: Uhh... haan, pichle hafte naya soap liya tha ghar mein.',
      'Doctor: Isko use karna band karo abhi se. Itching bahut hai?',
      'Patient: Bahut zyada hai doctor, khas kar raat ko.',
      'Doctor: Koi bukhaar?',
      'Patient: Nahi, bukhaar nahi hai.',
      'Doctor: Let me examine... Both arms mein urticaria pattern dikha raha hai. Allergic reaction hai naye soap se.',
      'Doctor: Antihistamine aur cream likh raha hoon. Koi naya product use mat karo. 7 din mein theek ho jaana chahiye.',
    ];
  }

  if (r.includes('cold') || r.includes('cough') || r.includes('throat')) {
    return [
      'Patient: Doctor, naak bahut beh raha hai, gala bhi dard kar raha hai.',
      'Doctor: Kab se hai? Bukhaar bhi tha?',
      'Patient: 5 din se hai. Pehle 2 din halka bukhaar tha, ab nahi hai.',
      'Doctor: Seene mein koi tightness ya saans lene mein takleef?',
      'Patient: Nahi, woh nahi hai. Bas khaans aati hai kabhi kabhi.',
      'Doctor: Let me check throat... Posterior pharyngeal wall redish hai. Chest bilkul clear hai.',
      'Patient: Kuch khane ka mann nahi kar raha doctor.',
      'Doctor: Common cold hai — viral hai, antibiotics ki zaroorat nahi. Steam lo, garam paani piyo.',
      'Doctor: Main cetirizine aur cough syrup likh raha hoon. 5 din mein theek ho jaana chahiye.',
    ];
  }

  if (r.includes('chest') || r.includes('cardiac') || r.includes('heart')) {
    return [
      'Doctor: Chest pain kab se aa raha hai?',
      'Patient: 2 hafte se doctor. Chalte waqt aata hai, 5 minute mein theek ho jaata hai.',
      'Doctor: Kahan feel hota hai exactly? Baayein hath mein bhi jaata hai?',
      'Patient: Haan, left shoulder tak thoda jaata hai. Rest lene pe theek ho jaata hai.',
      'Doctor: Pehle aisa hua tha? Family mein kisi ko heart ki problem hai?',
      'Patient: Nahi pehle nahi hua. Papa ko heart attack aaya tha 10 saal pehle.',
      'Doctor: BP check karte hain... 148/94 aa raha hai. Yeh concerning hai.',
      'Doctor: Yeh stable angina ke symptoms hain. Aapko urgent ECG aur Echo karwana hoga.',
      'Doctor: Aspirin aur Atorvastatin shuru kar rahe hain. Zyada mehnat bilkul mat karo jaanch tak.',
      'Doctor: Agar chest pain rest pe bhi aaye toh seedha emergency mein jaana.',
    ];
  }

  // Default
  return [
    'Doctor: Theek hai, bataiye kya takleef hai aaj?',
    `Patient: Doctor, ${reason || 'thodi takleef hai'}.`,
    'Doctor: Kitne din se hai yeh problem?',
    'Patient: Kuch din se hai doctor.',
    'Doctor: Koi aur symptoms toh nahi hain? Bukhaar, qay, dard?',
    'Patient: Nahi, woh sab theek hai.',
    'Doctor: Achha, examination karte hain. Saans andar lo...',
    'Doctor: Sab normal lag raha hai. Main treatment likh deta hoon.',
  ];
}

// ── Store ──────────────────────────────────────────────────────────────────────

const EMPTY_VITALS: Vitals = {
  bloodPressure: '',
  pulse: '',
  temperature: '',
  weight: '',
  spo2: '',
};

interface ConsultationStore extends ConsultationState {
  startConsultation: (
    patient: { id: string; name: string; age: number; gender: 'M' | 'F' | 'Other'; reason: string },
    recordingMode: 'full-ambient' | 'prescription-only'
  ) => void;
  setRecordingMode: (mode: 'full-ambient' | 'prescription-only') => void;
  startRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  updateTranscript: (text: string) => void;
  updateDuration: (seconds: number) => void;
  updateVitals: (partial: Partial<Vitals>) => void;
  endConsultation: () => void;
  resetConsultation: () => void;
}

export const useConsultationStore = create<ConsultationStore>((set, get) => ({
  isActive: false,
  patientId: null,
  patientName: '',
  patientAge: 0,
  patientGender: 'M',
  reason: '',
  recordingMode: 'full-ambient',
  recordingStatus: 'idle',
  startTime: null,
  duration: 0,
  transcript: '',
  generatedNote: null,
  vitals: { ...EMPTY_VITALS },

  startConsultation: (patient, recordingMode) => {
    set({
      isActive: true,
      patientId: patient.id,
      patientName: patient.name,
      patientAge: patient.age,
      patientGender: patient.gender,
      reason: patient.reason,
      recordingMode,
      recordingStatus: 'idle',
      startTime: new Date().toISOString(),
      duration: 0,
      transcript: '',
      generatedNote: null,
      vitals: { ...EMPTY_VITALS },
    });
  },

  setRecordingMode: (mode) => set({ recordingMode: mode }),

  startRecording: () => set({ recordingStatus: 'recording' }),

  pauseRecording: () => set({ recordingStatus: 'paused' }),

  resumeRecording: () => set({ recordingStatus: 'recording' }),

  updateTranscript: (text) =>
    set((state) => ({ transcript: state.transcript ? state.transcript + '\n' + text : text })),

  updateDuration: (seconds) => set({ duration: seconds }),

  updateVitals: (partial) =>
    set((state) => ({ vitals: { ...state.vitals, ...partial } })),

  endConsultation: () => {
    set({ recordingStatus: 'processing' });
    const reason = get().reason;
    setTimeout(() => {
      const note = generateNote(reason);
      set({ recordingStatus: 'completed', generatedNote: note, isActive: false });
    }, 2000);
  },

  resetConsultation: () => {
    set({
      isActive: false,
      patientId: null,
      patientName: '',
      patientAge: 0,
      patientGender: 'M',
      reason: '',
      recordingMode: 'full-ambient',
      recordingStatus: 'idle',
      startTime: null,
      duration: 0,
      transcript: '',
      generatedNote: null,
      vitals: { ...EMPTY_VITALS },
    });
  },
}));
