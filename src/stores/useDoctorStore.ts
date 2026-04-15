import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ClinicSetup {
  // Doctor Details
  doctorName: string;
  qualifications: string;
  registrationNumber: string;
  speciality: string;

  // Clinic Details
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  clinicLogo?: string; // base64 data URL

  // Preferences
  defaultConsultationFee: number;
  defaultRecordingMode: 'full-ambient' | 'prescription-only';
  prescriptionTemplate: 'classic' | 'modern' | 'minimal' | 'elegant';
  noteFormat: 'indian' | 'soap';

  // Status
  isSetupComplete: boolean;
}

const DEMO_DATA: ClinicSetup = {
  doctorName: 'Dr. Neha Sharma',
  qualifications: 'MBBS, MD (General Medicine)',
  registrationNumber: 'KMC-48291',
  speciality: 'General Physician',
  clinicName: 'Sharma Health Clinic',
  clinicAddress: '42, 2nd Cross, HSR Layout Sector 1, Bengaluru - 560102',
  clinicPhone: '9876543210',
  clinicLogo: undefined,
  defaultConsultationFee: 500,
  defaultRecordingMode: 'full-ambient',
  prescriptionTemplate: 'modern',
  noteFormat: 'indian',
  isSetupComplete: true,
};

interface DoctorStore extends ClinicSetup {
  updateSetup: (partial: Partial<ClinicSetup>) => void;
  setClinicLogo: (base64: string) => void;
  removeClinicLogo: () => void;
  resetToDefaults: () => void;
}

export const useDoctorStore = create<DoctorStore>()(
  persist(
    (set) => ({
      ...DEMO_DATA,

      updateSetup: (partial) => set((state) => ({ ...state, ...partial })),

      setClinicLogo: (base64) => set({ clinicLogo: base64 }),

      removeClinicLogo: () => set({ clinicLogo: undefined }),

      resetToDefaults: () => set({ ...DEMO_DATA }),
    }),
    {
      name: 'zivika-clinic-setup',
    }
  )
);
