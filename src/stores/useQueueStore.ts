import { create } from 'zustand';

export interface QueuePatient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  phone: string;
  reason: string;
  status: 'waiting' | 'in-consultation' | 'done';
  queueNumber: number;
  addedAt: string;
  consultationStartedAt?: string;
  consultationEndedAt?: string;
  consultationFee?: number;
  paymentMode?: 'cash' | 'upi';
}

interface QueueStore {
  patients: QueuePatient[];
  addPatient: (
    patient: Omit<QueuePatient, 'id' | 'queueNumber' | 'addedAt' | 'status'>
  ) => string;
  markInConsultation: (id: string) => void;
  markDone: (id: string, fee?: number, paymentMode?: 'cash' | 'upi') => void;
  removePatient: (id: string) => void;
  getWaitingCount: () => number;
  getInConsultationCount: () => number;
  getDoneCount: () => number;
  getTotalCount: () => number;
  getTodayCollections: () => number;
}

// Seed timestamp: today's date at various times
const today = new Date();
const t = (h: number, m: number) => {
  const d = new Date(today);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const INITIAL_PATIENTS: QueuePatient[] = [
  {
    id: 'p1',
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'M',
    phone: '9876543210',
    reason: 'Fever and body ache for 3 days',
    status: 'done',
    queueNumber: 1,
    addedAt: t(9, 5),
    consultationStartedAt: t(9, 10),
    consultationEndedAt: t(9, 22),
    consultationFee: 300,
    paymentMode: 'cash',
  },
  {
    id: 'p2',
    name: 'Priya Sharma',
    age: 28,
    gender: 'F',
    phone: '9812345678',
    reason: 'Follow-up for thyroid',
    status: 'done',
    queueNumber: 2,
    addedAt: t(9, 15),
    consultationStartedAt: t(9, 25),
    consultationEndedAt: t(9, 38),
    consultationFee: 300,
    paymentMode: 'upi',
  },
  {
    id: 'p3',
    name: 'Mohammed Irfan',
    age: 62,
    gender: 'M',
    phone: '9988776655',
    reason: 'Chest pain on exertion',
    status: 'in-consultation',
    queueNumber: 3,
    addedAt: t(9, 30),
    consultationStartedAt: t(9, 45),
  },
  {
    id: 'p4',
    name: 'Sunita Devi',
    age: 35,
    gender: 'F',
    phone: '9123456789',
    reason: 'Skin rash on both arms',
    status: 'waiting',
    queueNumber: 4,
    addedAt: t(9, 50),
  },
  {
    id: 'p5',
    name: 'Amit Patel',
    age: 50,
    gender: 'M',
    phone: '9456123789',
    reason: 'Diabetes review, sugar levels high',
    status: 'waiting',
    queueNumber: 5,
    addedAt: t(10, 5),
  },
  {
    id: 'p6',
    name: 'Lakshmi Venkatesh',
    age: 8,
    gender: 'F',
    phone: '9654321098',
    reason: 'Cold and cough, not eating properly',
    status: 'waiting',
    queueNumber: 6,
    addedAt: t(10, 20),
  },
];

function generateId(): string {
  return `p${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  patients: INITIAL_PATIENTS,

  addPatient: (patientData) => {
    const patients = get().patients;
    const nextQueueNumber =
      patients.length > 0
        ? Math.max(...patients.map((p) => p.queueNumber)) + 1
        : 1;

    const newId = generateId();
    const newPatient: QueuePatient = {
      ...patientData,
      id: newId,
      queueNumber: nextQueueNumber,
      addedAt: new Date().toISOString(),
      status: 'waiting',
    };

    set({ patients: [...patients, newPatient] });
    return newId;
  },

  markInConsultation: (id) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === id
          ? { ...p, status: 'in-consultation', consultationStartedAt: new Date().toISOString() }
          : p
      ),
    }));
  },

  markDone: (id, fee, paymentMode) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'done',
              consultationEndedAt: new Date().toISOString(),
              ...(fee !== undefined ? { consultationFee: fee } : {}),
              ...(paymentMode !== undefined ? { paymentMode } : {}),
            }
          : p
      ),
    }));
  },

  removePatient: (id) => {
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== id),
    }));
  },

  getWaitingCount: () => get().patients.filter((p) => p.status === 'waiting').length,

  getInConsultationCount: () =>
    get().patients.filter((p) => p.status === 'in-consultation').length,

  getDoneCount: () => get().patients.filter((p) => p.status === 'done').length,

  getTotalCount: () => get().patients.length,

  getTodayCollections: () =>
    get()
      .patients.filter((p) => p.status === 'done' && p.consultationFee !== undefined)
      .reduce((sum, p) => sum + (p.consultationFee ?? 0), 0),
}));
