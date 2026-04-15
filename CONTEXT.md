# ZIVIKA SCRIBE — Project Context
## Read this file before every task. Update it when changes are made.

---

## PRODUCT IDENTITY
- **Product Name:** Zivika Scribe
- **Tagline:** India's Intelligent Health OS
- **Company:** Zivika Labs Pvt Ltd                                                                                                                 Logo:    https://drive.google.com/file/d/1wMFtTYz63PGDmC1glbOPhWZm7PAVqshu/view?usp=sharing    
- **What it is:** A mobile-first web application that serves as the daily operating system for Indian clinic doctors. The doctor opens it every morning, manages their patient queue, conducts consultations with AI-powered clinical documentation, generates branded prescriptions, sends them to patients via WhatsApp, tracks daily earnings, and views analytics. The goal is the Zero Admin Clinic — the doctor just practices medicine, Zivika handles everything else.
- **Logo:** Located at `/public/logo.png` (download from: https://drive.google.com/file/d/1wMFtTYz63PGDmC1glbOPhWZm7PAVqshu/view?usp=sharing). Use this logo in the sidebar header, login page, branded prescription footer, favicon, and PWA manifest icon.
- **Target User:** Single-doctor clinics in India. Tier 1, 2, and 3 cities. Doctors who see 30-60 patients/day. Many use 3-5 year old Android phones on 4G. The app must work in these conditions.

---

## BRANDING & DESIGN SYSTEM

### Color Palette
- **Primary:** #0D9488 (Teal 600 — trust, healthcare, professional)
- **Primary Dark:** #0F766E (Teal 700 — hover states, active states)
- **Primary Light:** #CCFBF1 (Teal 50 — backgrounds, subtle highlights)
- **Secondary:** #1E293B (Slate 800 — text, headers, strong contrast)
- **Background:** #F8FAFC (Slate 50 — main app background)
- **Surface:** #FFFFFF (White — cards, modals, content areas)
- **Border:** #E2E8F0 (Slate 200 — dividers, input borders)
- **Text Primary:** #1E293B (Slate 800)
- **Text Secondary:** #64748B (Slate 500)
- **Text Muted:** #94A3B8 (Slate 400)
- **Success:** #16A34A (Green 600 — approved, completed, positive values)
- **Warning:** #D97706 (Amber 600 — alerts, pending states)
- **Error:** #DC2626 (Red 600 — errors, critical alerts, abnormal values)
- **Accent:** #2563EB (Blue 600 — links, interactive elements, info states)

### Typography
- **Font Family:** Inter (Google Fonts) — clean, medical-grade readability
- **Headings:** Inter Bold (700)
- **Body:** Inter Regular (400)
- **Labels/Captions:** Inter Medium (500)
- **Monospace (for medical data):** JetBrains Mono

### Design Rules
- Mobile-first responsive design. Every screen must work perfectly on a 360px wide Android phone.
- Minimum touch target: 44x44px for all tappable elements.
- Border radius: 8px for cards, 6px for buttons, 4px for inputs.
- Shadows: Use subtle shadows (shadow-sm) for cards. No heavy drop shadows.
- Spacing: Use 4px base unit (4, 8, 12, 16, 20, 24, 32, 40, 48).
- Icons: Lucide React icons throughout.
- No heavy animations. Subtle transitions only (150ms ease).
- Every screen must load in under 2 seconds on 4G.
- Dark mode: NOT in V1. Light mode only.

---

## TECH STACK
- **Framework:** Next.js 14+ (App Router) with TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui as base, customized to our design system
- **Icons:** Lucide React
- **State Management:** Zustand (lightweight, scalable, persisted state — replaces Context + useReducer)
- **Forms:** React Hook Form + Zod validation
- **PDF Generation:** Puppeteer (server-side HTML-to-PDF for branded prescriptions — handles Indian language text, logos, complex table layouts, print-quality output)
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Phone number + OTP authentication (V1: simple email/password login, V1.1: OTP via MSG91 or Gupshup)
- **API:** Next.js API routes (REST). Designed for easy migration to dedicated backend if needed at scale.
- **Speech-to-Text:** Sarvam AI API (primary — multilingual Indian language transcription). Deepgram (fallback for English-heavy). Browser Web Speech API (emergency fallback).
- **LLM Intelligence:** Cascading AI provider system with automatic failover:
  - Primary: Groq (Llama 3.3 70B) — fastest inference
  - Fallback 1: Groq (Llama 3.1 8B) — lighter model, still fast
  - Fallback 2: Cerebras (Llama 3.3 70B) — alternative fast inference
  - Fallback 3: Together AI (Llama 3.3 70B)
  - Fallback 4: Google Gemini 2.0 Flash
  - Fallback 5: OpenRouter (auto-routes to best available)
  - Each provider has a 5-second timeout. If it fails or times out, the next provider is called automatically. The doctor NEVER sees "AI service unavailable."
  - All providers use the same structured prompt template. Provider abstraction layer makes adding/removing providers a config change.
- **WhatsApp:** Gupshup WhatsApp Business API (V1: simulated — log + toast. V1.1: live integration)
- **File Storage:** Local filesystem in V1. AWS S3 Mumbai or Cloudflare R2 in V1.1.
- **Hosting:** Vercel (frontend + API routes) + Neon PostgreSQL (serverless, auto-scaling)
- **PWA:** next-pwa for offline capability (V1: basic caching. V1.1: full offline-first with IndexedDB sync)
- **Fonts:** Inter (Google Fonts) for UI, JetBrains Mono for medical data

---

## APP STRUCTURE

### Navigation
- Left sidebar on desktop, bottom tab bar on mobile
- Sidebar shows: Zivika logo + "Zivika Scribe" text, then navigation items
- Navigation items:
  1. **Queue** (LayoutList icon) — /queue — Home screen, default view
  2. **Patients** (Users icon) — /patients — Patient registry and search
  3. **Scribe** (Mic icon) — /scribe — **CORE FEATURE**. Center position in both sidebar and bottom nav. Instagram-style raised center button in mobile bottom nav.
  4. **Analytics** (BarChart3 icon) — /analytics — Dashboard with stats
  5. **Settings** (Settings icon) — /settings — Clinic setup, templates, preferences, **Payments & Collections tab**
- Collections is NOT a separate nav item — it lives inside Settings → Payments tab
- Routes /consultation/* and /review/* render full-screen with NO sidebar/header/bottomnav

### Screen Flow (Doctor's Daily Journey)
1. Doctor opens app → sees **Queue Screen** (today's patient list)
2. Taps patient name → sees **Patient Detail** (history of all visits)
3. Taps "Start Consultation" → enters **Consultation Screen** (recording active, live transcript in subtle sidebar)
4. Taps "End Consultation" → enters **Preview-Edit Screen** (THE most important screen — branded prescription layout, every field editable in-place, what you see is what gets sent)
5. Taps "Approve & Send" → PDF generated, WhatsApp sent, record saved, follow-up reminder scheduled, fee logged → returns to **Queue Screen** with next patient highlighted
6. End of day → checks **Collections Screen** (today's earnings)
7. Periodically → checks **Analytics Screen** (patients seen, common diagnoses, follow-up compliance)

---

## V1 FEATURE LIST (10 Features — Complete Daily Loop)

### 1. Clinic Setup (one-time, Settings screen)
- Doctor enters: name, qualifications, registration number, clinic name, address, phone
- Optional logo upload (if none, generate clean text header)
- Choose from 3-4 prescription templates
- Set default consultation fee
- Set default recording mode (Full Ambient / Prescription Only)

### 2. Patient Queue (home screen)
- Today's date prominently displayed
- List of patients with: name, age, gender, reason for visit, status (Waiting/In Consultation/Done)
- Add patient: name, age, gender, phone, one-line reason
- One tap: mark "In Consultation"
- One tap: mark "Done"
- Queue position number visible
- WhatsApp notification when patient is 2 away (V1: placeholder, live in V1.1)

### 3. Patient Registration & History
- New patient: 30-second registration (name, age, gender, phone, ABHA ID optional)
- Returning patient: tap name → complete visit history with every past prescription and note
- Search by name or phone number

### 4. Consultation Scribe
- "Start Consultation" button on patient record
- Recording mode toggle: Full Ambient / Prescription Only
- Full Ambient: Sarvam AI transcribes conversation, subtle live transcript sidebar
- Prescription Only: no recording, doctor dictates only medicines at end
- "End Consultation" triggers Groq to generate clinical note
- Note format (Indian doctor format, NOT SOAP by default):
  - Chief Complaint
  - History
  - On Examination
  - Diagnosis
  - Treatment (prescription table)
  - Advice
  - Follow-Up
- SOAP available as option in settings

### 5. Preview-Edit Screen (MOST CRITICAL SCREEN)
- Shows the FINAL branded prescription document layout — same as what patient receives
- Every field is tappable and editable IN PLACE
- No separate "preview" and "edit" modes
- Sections: Patient Details (with vitals entry), Chief Complaint, History, On Examination, Diagnosis, Prescription Table (add/edit/delete rows, each cell editable), Advice, Follow-Up (quick date picker: 3d/5d/7d/15d/1m/custom), Investigation Orders
- Auto-saves on every edit (no "save draft" button)
- No "are you sure?" confirmation dialogs
- "Approve & Send" button: generates PDF, saves record, sends WhatsApp, sets reminder, logs fee, returns to queue

### 6. Branded Prescription PDF
- Clinic header: logo (or text header), clinic name, address, phone
- Doctor: name, qualifications, registration number
- Patient: name, age, gender, date of visit
- Clinical note sections
- Prescription table: medicine, dosage, frequency, duration, instructions
- Follow-up date
- QR code (placeholder in V1)
- Subtle Zivika Scribe branding at bottom: "Powered by Zivika Scribe — India's Intelligent Health OS"
- 3-4 template options

### 7. WhatsApp Delivery
- On approval, branded PDF sent to patient's WhatsApp number
- Text summary included: "Dear [Name], here is your prescription from Dr. [Name]. Medicines: [list]. Follow-up: [date]. Contact: [clinic phone]."
- V1: Simulate WhatsApp send (log to console + show success toast). Live WhatsApp integration in V1.1.

### 8. Follow-Up Reminder
- If follow-up date set, patient gets WhatsApp reminder 1 day before
- "Reminder: Your follow-up with Dr. [Name] is tomorrow. Please visit [Clinic Name] or call [number] to confirm."
- V1: Schedule reminder in database. Live WhatsApp delivery in V1.1.

### 9. Daily Collection Tracker
- Each patient's consultation fee entered at time of visit
- Cash / UPI toggle
- Daily total, weekly total, monthly total
- Simple list view grouped by date
- Export as simple report (V1: CSV)

### 10. Basic Analytics Dashboard
- Patients seen: today / this week / this month
- Average consultation time
- Common diagnoses (auto-tagged from notes over time — V1: basic keyword extraction)
- Follow-up compliance rate: patients given follow-up date who actually returned
- Simple charts (bar chart for daily patients, pie chart for payment modes)

---

## WHAT IS NOT IN V1
- No patient-facing app
- No lab integration
- No pharmacy integration
- No telemedicine
- No patient-side appointment booking
- No ABDM live push (data structure ABDM-ready, live integration month 3-4)
- No report analysis / X-ray AI
- No Doctor Copilot
- No multi-doctor clinic support
- No inventory management
- No insurance integration
- No dark mode
- No diagnostic AI anywhere

---

## KEY UX RULES
1. **10-Second Rule:** Every primary action completable in under 10 seconds.
2. **Preview IS Edit:** The preview-edit screen shows the final branded document. Editing happens in-place on the final layout. No separate modes.
3. **One Tap Flow:** End consultation → review/edit → approve = one continuous flow, no page reloads.
4. **Mobile First:** Design for 360px phone first, scale up to tablet/desktop.
5. **No Forced Onboarding:** Core features usable within 5 minutes of first open, zero training.
6. **Offline Resilient:** If internet drops, continue working locally, sync when back (V1: basic PWA caching).
7. **No Heavy Loading:** No blocking spinners during consultation. Background processing with subtle indicators.

---

## AI PIPELINE ARCHITECTURE
1. Doctor taps "Start Consultation" → audio capture begins (browser MediaRecorder API)
2. Audio chunks sent to Sarvam AI API → returns real-time transcript in original language. If Sarvam fails, fallback to Deepgram. If both fail, fallback to browser Web Speech API.
3. Doctor taps "End Consultation" → full transcript sent to AI Provider Chain:
   - Call Groq (Llama 3.3 70B) with 5-second timeout
   - If fails → call Groq (Llama 3.1 8B) with 5-second timeout
   - If fails → call Cerebras with 5-second timeout
   - If fails → call Together AI with 5-second timeout
   - If fails → call Gemini Flash with 5-second timeout
   - If fails → call OpenRouter with 5-second timeout
   - All use identical structured prompt expecting JSON output
4. AI returns structured clinical note in Indian format (Chief Complaint, History, Examination, Diagnosis, Treatment, Advice, Follow-Up)
5. Note populates the Preview-Edit screen
6. Doctor edits and approves → final record saved
7. **Edit Logging:** Every AI-generated field stored alongside doctor's final edited version in EditLog table. Fields tracked: chief_complaint, history, examination, diagnosis, treatment (each medicine row), advice, follow_up. This data trains the scribe to learn each doctor's preferences over time. V1: collect only, do not act on it.
8. **Provider Logging:** Which AI provider successfully responded is logged per consultation for monitoring reliability and cost.

---

## DATABASE KEY ENTITIES
- **Doctor** (profile, credentials, clinic details, preferences)
- **Patient** (name, age, gender, phone, ABHA ID, created_at)
- **Consultation** (doctor_id, patient_id, date, recording_mode, ai_generated_note, doctor_edited_note, prescription, follow_up_date, consultation_fee, payment_mode, status)
- **QueueEntry** (doctor_id, patient_id, date, position, status, reason_for_visit)
- **EditLog** (consultation_id, field_name, ai_value, doctor_value, timestamp)
- **AIProviderLog** (consultation_id, provider_name, response_time_ms, success boolean, error_message if failed, timestamp)

---

## FILE STRUCTURE
/zivika-scribe
├── CONTEXT.md (this file)
├── public/
│   └── logo.png
├── src/
│   ├── app/ (Next.js App Router pages)
│   │   ├── layout.tsx (root layout with sidebar/bottom nav)
│   │   ├── page.tsx (redirects to /queue)
│   │   ├── queue/ (queue screen — home)
│   │   ├── patients/ (patient list + detail + history)
│   │   ├── consultation/ (active consultation screen)
│   │   ├── review/ (preview-edit screen)
│   │   ├── collections/ (daily tracker)
│   │   ├── analytics/ (dashboard)
│   │   └── settings/ (clinic setup)
│   ├── components/
│   │   ├── ui/ (shadcn components)
│   │   ├── layout/ (Sidebar, BottomNav, Header)
│   │   ├── queue/ (QueueList, QueueItem, AddPatient)
│   │   ├── patient/ (PatientCard, PatientHistory, VisitCard)
│   │   ├── consultation/ (RecordingControls, TranscriptSidebar)
│   │   ├── review/ (PreviewEdit, EditableSection, PrescriptionTable)
│   │   ├── prescription/ (PrescriptionPDF, TemplateSelector)
│   │   ├── collections/ (DailyTracker, PaymentEntry)
│   │   └── analytics/ (StatsCard, Charts)
│   ├── lib/
│   │   ├── db/ (Prisma schema, database utilities)
│   │   ├── ai/
│   │   │   ├── provider.ts (AI provider abstraction with cascading fallback)
│   │   │   ├── sarvam.ts (Sarvam AI speech-to-text integration)
│   │   │   └── prompts.ts (structured prompt templates for clinical note generation)
│   │   ├── whatsapp/ (WhatsApp API integration)
│   │   ├── pdf/
│   │   │   ├── template.ts (HTML prescription template)
│   │   │   └── generator.ts (Puppeteer PDF generation)
│   │   └── utils/ (helpers, formatters, validators)
│   ├── stores/
│   │   ├── useQueueStore.ts
│   │   ├── usePatientStore.ts
│   │   ├── useConsultationStore.ts
│   │   ├── useDoctorStore.ts
│   │   └── useCollectionStore.ts
│   ├── hooks/ (custom React hooks)
│   ├── context/ (React Context providers)
│   ├── types/ (TypeScript interfaces and types)
│   └── styles/ (global styles, Tailwind config extensions)
├── prisma/
│   └── schema.prisma
├── tailwind.config.ts
├── next.config.js
├── package.json
└── tsconfig.json

---

## CURRENT BUILD STATUS
- [x] Project initialized
- [x] CONTEXT.md created
- [x] Branding and design system set up
- [x] Layout (sidebar + bottom nav) built
- [x] Queue screen
- [x] Patient registration and history
- [x] Consultation screen
- [x] Preview-edit screen
- [x] Branded prescription PDF
- [x] WhatsApp delivery (simulated)
- [ ] Follow-up reminders (database scheduled)
- [ ] Collection tracker
- [x] Analytics dashboard
- [x] Settings / clinic setup
- [x] Final UI polish pass completed (QueueItem pill buttons, Sidebar ChevronRight, consultation 3-ring pulse + gradient button + breathe + transcript borders, review paper shadow + shimmer Approve button, SuccessOverlay SVG draw-on checkmark, BottomNav ring-white + pulse-scribe, globals.css all animations)
- [ ] Sarvam AI integration
- [ ] Groq AI integration
- [ ] Edit logging system

---

## PROMPT INSTRUCTIONS FOR COPILOT
When working on this project:
1. ALWAYS read CONTEXT.md first before any task.
2. Follow the design system exactly — colors, typography, spacing, border radius.
3. Mobile-first: design for 360px phone, then scale up.
4. Use shadcn/ui components as base, customized with our color palette.
5. Use Lucide React for all icons.
6. TypeScript strict mode — no `any` types.
7. Every component must be responsive and touch-friendly (44px min touch targets).
8. Use the exact file structure defined above.
9. After completing any feature, update the CURRENT BUILD STATUS section in CONTEXT.md.
10. When in doubt, choose the simpler implementation. V1 is about shipping, not perfection.
11. Use Zustand for all global state (current doctor, active queue, active consultation). Create stores in src/stores/ directory.
12. The AI service layer must be provider-agnostic. Create src/lib/ai/provider.ts that abstracts the LLM call behind a single function. Switching or adding providers should never require changing any UI code.
13. PDF generation uses server-side Puppeteer rendering of HTML templates. The prescription HTML template is designed once and rendered to PDF. This ensures Indian language text, logos, and complex layouts render perfectly.
14. All API integrations (Sarvam, Groq, WhatsApp) must have error handling with user-friendly fallback. The doctor must never see a technical error message. Always show a human-readable message with a retry option.
